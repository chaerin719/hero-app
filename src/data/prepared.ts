// 발표 준비 상태 A~D. 링크 없는 준비 경로 /__prepare/:id 가 발표 전 Chrome 프로필마다 1회 적용한다.
// 기준: design/plan.md 3절(A 790° · B 3,790° · C 71,790° · D 일요일 23:58), architecture-decisions D1~D3.
// 데모 장치를 화면에 두지 않기 위해 상태를 코드로 만든다(D1). 앱 안 어디에도 이 경로로 가는 링크가 없다.
// 연속 학습일은 Figma 02-4·02-5·02-6 예시(12·20·480일)를 따른다 — 그 호감도에 이른 사용자로 보이게 한다.
// D는 이번 주 학습 이력(완료 세션·저장·원장)을 실제 지급과 같은 키로 채운다 — 8막의 랭킹·기여도·마감 보상이 진짜 기록에서 계산된다.
// A~C는 이력을 두지 않는다: 7막은 홈 성장만 보여 주고, 이력의 학습 완료가 7막 학습 보상과 겹치지 않게 한다.
// 누적 호감도는 이력 합을 뺀 나머지를 준비 지급(PREPARED, 랭킹 제외)으로 채워 목표 값을 지킨다.

import { grantAffinity, totalAffinity, type GrantInput } from '@/domain/affinity'
import { MISSION_REWARD, missionRewardKey } from '@/domain/mission'
import { REVIEW_REWARD, reviewRewardKey } from '@/domain/review'
import { CONTENT_REWARD, contentRewardKey } from '@/domain/session'
import {
  createInitialState,
  requireUser,
  type ContentType,
  type LearningSession,
  type MissionId,
  type RootState,
  type SavedItem,
} from '@/domain/state'
import { DAY_MS, kstDateKey, kstSundayAtMs, shiftDateKey, startOfKstDayMs } from '@/domain/time'

export type PreparedId = 'A' | 'B' | 'C' | 'D'

const CHARACTER_ID = 'gojo_satoru'

const ANIME_ID = 'jujutsu_kaisen'

const HOUR_MS = 60 * 60 * 1000

const PREPARED_AFFINITY: Record<PreparedId, number> = {
  A: 790,
  B: 3790,
  C: 71790,
  D: 1200,
}

// 적용한 날까지 이어진 학습일 수. 적용한 날을 넣어, 발표가 다음 날이어도 연속이 끊기지 않는다(D10 '하루를 놓치면 0').
// D는 0 — 학습일은 아래 이력의 날짜에서 나온다.
const PREPARED_STREAK_DAYS: Record<PreparedId, number> = {
  A: 12,
  B: 20,
  C: 480,
  D: 0,
}

// 이력 한 줄: 준비 시각의 날짜에서 daysBefore일 전 hour시에 일어난 일.
type HistoryEvent =
  | { kind: 'content'; daysBefore: number; hour: number; contentType: ContentType; contentId: string }
  | { kind: 'mission'; daysBefore: number; hour: number; missionId: MissionId }
  | { kind: 'review'; daysBefore: number; hour: number }
  | { kind: 'save'; daysBefore: number; hour: number; item: Omit<SavedItem, 'savedAt'> }

// D: 일요일 기준 목·금·토 → 연속 학습 3일(일요일은 아직 학습 전).
// 기여 합 +150° = 학습 30 · 미션 90 · 복습 30(Figma 05-2 기여 내역 예시). 고죠 그룹 2위(data/ranking).
const D_HISTORY: HistoryEvent[] = [
  { kind: 'content', daysBefore: 3, hour: 20, contentType: 'CLIP', contentId: 'jjk_s01e01_clip1' },
  { kind: 'mission', daysBefore: 3, hour: 20, missionId: 'clip_1' },
  { kind: 'content', daysBefore: 2, hour: 21, contentType: 'SCRIPT', contentId: 'jjk_quote_gojo_saikyou' },
  { kind: 'save', daysBefore: 2, hour: 21, item: { type: 'dialogue', itemId: 'jjk_quote_gojo_saikyou', animeId: ANIME_ID, episodeId: null } },
  { kind: 'save', daysBefore: 2, hour: 21, item: { type: 'word', itemId: 'w_saikyou', animeId: ANIME_ID, episodeId: null } },
  { kind: 'save', daysBefore: 2, hour: 21, item: { type: 'word', itemId: 'w_daijoubu', animeId: ANIME_ID, episodeId: null } },
  { kind: 'review', daysBefore: 2, hour: 22 },
  { kind: 'mission', daysBefore: 2, hour: 22, missionId: 'review' },
  { kind: 'content', daysBefore: 1, hour: 19, contentType: 'CLIP', contentId: 'jjk_s01e01_clip2' },
  { kind: 'mission', daysBefore: 1, hour: 19, missionId: 'clip_1' },
]

const PREPARED_HISTORY: Record<PreparedId, HistoryEvent[]> = {
  A: [],
  B: [],
  C: [],
  D: D_HISTORY,
}

function recentActivityDays(realNowMs: number, count: number): string[] {
  const today = kstDateKey(realNowMs)
  const days: string[] = []
  for (let offset = count - 1; offset >= 0; offset -= 1) {
    days.push(shiftDateKey(today, -offset))
  }
  return days
}

export function isPreparedId(value: string): value is PreparedId {
  return value === 'A' || value === 'B' || value === 'C' || value === 'D'
}

function onboarded(realNowMs: number): RootState {
  return {
    ...createInitialState(),
    user: {
      id: `user-${realNowMs}`,
      nickname: '영웅',
      selectedAnimeId: ANIME_ID,
      selectedCharacterId: CHARACTER_ID,
      planId: 'FREE',
    },
  }
}

// 준비 상태의 '지금': D는 이번 주 일요일 23:58:00 KST(D3), 나머지는 적용한 실제 시각.
function preparedNowMs(id: PreparedId, realNowMs: number): number {
  if (id === 'D') {
    return kstSundayAtMs(realNowMs, 23, 58)
  }
  return realNowMs
}

function historyEventMs(event: HistoryEvent, nowMs: number): number {
  return startOfKstDayMs(nowMs) - event.daysBefore * DAY_MS + event.hour * HOUR_MS
}

// 이력 한 줄의 호감도 지급. 실제 동작과 같은 원장 키를 쓴다(학습 = 05.1 콘텐츠 키, 미션·복습 = 날짜 키). 저장은 지급 없음.
function historyGrant(event: HistoryEvent, userId: string, dateKey: string): GrantInput | null {
  if (event.kind === 'content') {
    return {
      key: contentRewardKey(event.contentType, CHARACTER_ID, event.contentId),
      kind: event.contentType,
      characterId: CHARACTER_ID,
      amount: CONTENT_REWARD[event.contentType],
    }
  }
  if (event.kind === 'mission') {
    return { key: missionRewardKey(userId, dateKey, event.missionId), kind: 'MISSION', characterId: CHARACTER_ID, amount: MISSION_REWARD }
  }
  if (event.kind === 'review') {
    return { key: reviewRewardKey(userId, dateKey), kind: 'REVIEW', characterId: CHARACTER_ID, amount: REVIEW_REWARD }
  }
  return null
}

// 이력 한 줄을 실제 기록으로 옮긴다: 학습 = 완료 세션 + 기본 보상, 미션·복습 = 원장, 저장 = 저장함.
function applyHistoryEvent(state: RootState, event: HistoryEvent, nowMs: number): RootState {
  const atMs = historyEventMs(event, nowMs)
  const at = new Date(atMs).toISOString()
  let next = state
  if (event.kind === 'save') {
    next = { ...next, saved: [...next.saved, { ...event.item, savedAt: at }] }
  }
  if (event.kind === 'content') {
    const session: LearningSession = {
      id: `prepared-${event.contentId}`,
      characterId: CHARACTER_ID,
      contentType: event.contentType,
      contentId: event.contentId,
      status: 'completed',
      startedAt: at,
    }
    next = { ...next, sessions: [...next.sessions, session] }
  }
  const grant = historyGrant(event, requireUser(next).id, kstDateKey(atMs))
  if (grant === null) {
    return next
  }
  return grantAffinity(next, grant, atMs).state
}

export function preparedState(id: PreparedId, realNowMs: number): RootState {
  const nowMs = preparedNowMs(id, realNowMs)
  let state = onboarded(realNowMs)
  const historyDays: string[] = []
  for (const event of PREPARED_HISTORY[id]) {
    state = applyHistoryEvent(state, event, nowMs)
    const day = kstDateKey(historyEventMs(event, nowMs))
    if (!historyDays.includes(day)) {
      historyDays.push(day)
    }
  }
  const historySum = totalAffinity(state.ledger, CHARACTER_ID)
  state = grantAffinity(
    state,
    { key: `prepared:${id}`, kind: 'PREPARED', characterId: CHARACTER_ID, amount: PREPARED_AFFINITY[id] - historySum },
    realNowMs,
  ).state

  const prepared: RootState = {
    ...state,
    activityDays: [...historyDays, ...recentActivityDays(realNowMs, PREPARED_STREAK_DAYS[id])],
    levelUp: { kind: 'none' },
  }
  if (id !== 'D') {
    return prepared
  }
  // D: 일요일 23:58:00에서 멈추고, 첫 사용자 입력부터 흐른다(D3).
  return { ...prepared, clock: { kind: 'frozen', atMs: nowMs } }
}
