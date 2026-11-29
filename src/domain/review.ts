// 오늘의 복습: 대상 스냅샷 고정(ReviewRun), 항목 완료, 목록 전체 완료 때 +30° + 고정 미션 +30°, 한 번 더 복습.
// 기준: 명세 03.4 04-2~04-6, 05.1(유일 키 userId + KST date), 05.3, 09.2 ReviewRun, D05·D06, QA Q13·Q14.
// 명세와 다른 곳: 대상 고르기는 Figma 04-3 문구('저장한 항목 중 무작위 10개')를 따라 무작위. 난수는 부르는 쪽이 넘긴다(순수 함수 유지).

import { grantAffinity } from './affinity'
import { advanceMissions } from './mission'
import { requireUser, type ReviewRun, type RootState, type SavedItem } from './state'
import { recordActivityDay } from './streak'
import { kstDateKey } from './time'

export const REVIEW_MAX_ITEMS = 10

export const REVIEW_REWARD = 30

export type ReviewReward = { review: number; mission: number }

export type ReviewItemResult = { kind: 'progress' } | { kind: 'completed'; reward: ReviewReward } | { kind: 'ignored' }

// 저장 항목의 유일 키(09.2 SavedItem: type + itemId).
export function reviewItemKey(item: { type: string; itemId: string }): string {
  return `${item.type}:${item.itemId}`
}

export function todayReviewRun(state: RootState, nowMs: number): ReviewRun | null {
  const run = state.reviewRun
  if (run === null || run.dateKey !== kstDateKey(nowMs)) {
    return null
  }
  return run
}

// 오늘의 복습 대상 수. 고정 전이면 지금 저장 수(최대 10) — 02-2·04-1이 진입 전에 보이는 값.
export function reviewTargetCount(state: RootState, nowMs: number): number {
  const run = todayReviewRun(state, nowMs)
  if (run !== null) {
    return run.items.length
  }
  return Math.min(state.saved.length, REVIEW_MAX_ITEMS)
}

function pickRandom(candidates: SavedItem[], random: () => number): SavedItem[] {
  const shuffled = [...candidates]
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1))
    const current = shuffled[index] as SavedItem
    shuffled[index] = shuffled[other] as SavedItem
    shuffled[other] = current
  }
  return shuffled.slice(0, REVIEW_MAX_ITEMS)
}

// 04-2 진입. candidates = 지금 복습할 수 있는 저장 항목(콘텐츠가 없는 항목은 부르는 쪽이 뺀다, E15).
// | 지금 상태           | 사건                | 다음 상태                            |
// | 없음 · 다른 날 목록 | 진입, 후보 1개 이상 | 오늘 목록 고정(최대 10개, 진행 중)   |
// | 없음 · 다른 날 목록 | 진입, 후보 0개      | 그대로(대상 없음, 미션 미달성 — D05) |
// | 오늘 목록           | 진입                | 그대로(같은 대상·진행 복원)          |
export function openReviewRun(state: RootState, candidates: SavedItem[], nowMs: number, random: () => number): RootState {
  if (todayReviewRun(state, nowMs) !== null || candidates.length === 0) {
    return state
  }
  const run: ReviewRun = {
    dateKey: kstDateKey(nowMs),
    characterId: requireUser(state).selectedCharacterId,
    items: pickRandom(candidates, random),
    completedKeys: [],
    status: 'inProgress',
  }
  return { ...state, reviewRun: run }
}

// 오늘의 복습 보상의 원장 키(05.1 userId + KST date). 준비 상태의 학습 이력도 이 키를 쓴다.
export function reviewRewardKey(userId: string, dateKey: string): string {
  return `review:${userId}:${dateKey}`
}

// 목록 전체 완료 보상. 같은 날 두 번째부터는 원장 유일 키와 미션 달성 상태가 0으로 만든다(Q14).
function grantReviewReward(state: RootState, run: ReviewRun, nowMs: number): { state: RootState; result: ReviewReward } {
  const user = requireUser(state)
  const review = grantAffinity(
    state,
    { key: reviewRewardKey(user.id, run.dateKey), kind: 'REVIEW', characterId: run.characterId, amount: REVIEW_REWARD },
    nowMs,
  )
  const mission = advanceMissions(review.state, 'REVIEW', run.characterId, nowMs)
  let missionAmount = 0
  for (const reward of mission.result) {
    missionAmount += reward.amount
  }
  const next = recordActivityDay(mission.state, nowMs)
  return { state: next, result: { review: review.result.amount, mission: missionAmount } }
}

// 항목 하나의 정답 확인 뒤 '다음'(D05: 정답 확인 후 다음으로 완료).
// | 지금 상태            | 사건                    | 다음 상태                               |
// | 진행 중              | 항목 완료, 남은 항목 있음 | 진행 중(완료 키 추가, 같은 키는 한 번)   |
// | 진행 중              | 마지막 항목 완료         | 완료 + 보상(+30°, 미션 +30°, 학습일)     |
// | 완료 · 없음 · 다른 날 | 항목 완료               | 그대로(무시)                            |
export function completeReviewItem(state: RootState, itemKey: string, nowMs: number): { state: RootState; result: ReviewItemResult } {
  const run = todayReviewRun(state, nowMs)
  if (run === null || run.status === 'completed') {
    return { state, result: { kind: 'ignored' } }
  }
  const inRun = run.items.some((item) => reviewItemKey(item) === itemKey)
  if (!inRun) {
    return { state, result: { kind: 'ignored' } }
  }
  const completedKeys = run.completedKeys.includes(itemKey) ? run.completedKeys : [...run.completedKeys, itemKey]
  const allDone = run.items.every((item) => completedKeys.includes(reviewItemKey(item)))
  if (!allDone) {
    return { state: { ...state, reviewRun: { ...run, completedKeys } }, result: { kind: 'progress' } }
  }
  const finished: ReviewRun = { ...run, completedKeys, status: 'completed' }
  const rewarded = grantReviewReward({ ...state, reviewRun: finished }, finished, nowMs)
  return { state: rewarded.state, result: { kind: 'completed', reward: rewarded.result } }
}

// 04-6 '한 번 더 복습하기'. 같은 대상으로 처음부터(보상은 이미 받았으면 0).
// | 지금 상태      | 사건        | 다음 상태               |
// | 오늘 목록 완료 | 한 번 더    | 진행 중(완료 키 비움)    |
// | 그 밖         | 한 번 더    | 그대로                  |
export function restartReviewRun(state: RootState, nowMs: number): RootState {
  const run = todayReviewRun(state, nowMs)
  if (run === null || run.status !== 'completed') {
    return state
  }
  return { ...state, reviewRun: { ...run, completedKeys: [], status: 'inProgress' } }
}
