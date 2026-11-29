// 주간 랭킹 계산: 캐릭터 합산 순위, 캐릭터 안 개인 기여도 순위(D12), 개인 순위 보상, 기여 내역.
// 기준: 명세 07.1(더미 고정 주차별 점수 + 로컬 사용자 실제 점수 분리 합산), 05.1(개인 주간 랭킹 보상 200°/100°/50°),
// D08(보상은 누적에만, 캐릭터별 경쟁 그룹), D12(점수 내림차순 → 동일 점수 최초 도달 시각 → 안정 ID, 양수만 보상), architecture-decisions D4.
// 명세와 다른 곳: 더미 점수는 주 마감 점수만 고정하고, 주 중에는 지난 시간 비율만큼 쌓인 값으로 본다 —
// 새 주차가 0에서 시작하는 모습(07.1 '새 주차 점수 집계 시작')이 화면에 그대로 보이게 하려는 것.

import { weeklyAffinity } from './affinity'
import type { AffinityGrant, GrantKind, RootState } from './state'
import { kstWeekStartMs, WEEK_MS } from './time'

// 더미 참가자 한 명. weeklyScore = 그 주 마감 때 점수(매주 같다).
export type DummyParticipant = {
  id: string
  nickname: string
  characterId: string
  weeklyScore: number
}

export type CharacterRank = {
  characterId: string
  score: number
}

// 개인 기여도 순위 한 줄. reachedAtMs = 지금 점수에 처음 도달한 시각(D12 두 번째 기준).
export type ContributionEntry = {
  id: string
  nickname: string
  score: number
  reachedAtMs: number
  isMe: boolean
}

// 05-2 기여 내역 묶음. 순서 = 화면 순서(Figma 05-2 세 줄 + AI 채팅).
export type ContributionCategory = 'learning' | 'mission' | 'review' | 'chat'

export const CONTRIBUTION_CATEGORIES: ContributionCategory[] = ['learning', 'mission', 'review', 'chat']

// 순위 보상에 들지 않는 지급(RANK_REWARD·PREPARED)은 rankingEligible이 false라 어느 묶음에도 들어가지 않는다.
const CATEGORY_OF: Record<GrantKind, ContributionCategory | null> = {
  FULL: 'learning',
  CLIP: 'learning',
  SCRIPT: 'learning',
  MISSION: 'mission',
  REVIEW: 'review',
  CHAT: 'chat',
  RANK_REWARD: null,
  PREPARED: null,
}

// 1위 · 2위 · 3위 보상(05.1).
export const RANK_REWARDS: number[] = [200, 100, 50]

// 더미가 그 주 nowMs까지 쌓은 점수. 주 시작 전이면 0, 주가 끝났으면 마감 점수.
function dummyScoreAt(participant: DummyParticipant, weekKey: string, nowMs: number): number {
  const elapsed = Math.min(WEEK_MS, Math.max(0, nowMs - kstWeekStartMs(weekKey)))
  return Math.floor((participant.weeklyScore * elapsed) / WEEK_MS)
}

// 더미가 score점에 처음 도달한 시각(dummyScoreAt의 역).
function dummyReachedAtMs(participant: DummyParticipant, weekKey: string, score: number): number {
  const weekStart = kstWeekStartMs(weekKey)
  if (score === 0 || participant.weeklyScore === 0) {
    return weekStart
  }
  return weekStart + Math.ceil((score * WEEK_MS) / participant.weeklyScore)
}

// 내가 그 캐릭터로 그 주 점수에 처음 도달한 시각 = 마지막 유효 지급 시각(지급은 늘 양수라 점수가 줄지 않는다).
function myReachedAtMs(ledger: AffinityGrant[], characterId: string, weekKey: string): number {
  let reached = kstWeekStartMs(weekKey)
  for (const grant of ledger) {
    if (grant.characterId !== characterId || grant.weekKey !== weekKey || !grant.rankingEligible) {
      continue
    }
    reached = Math.max(reached, Date.parse(grant.at))
  }
  return reached
}

// 캐릭터별 주간 합산 호감도 = 더미 점수 + 내 점수(분리 합산, 07.1). 더미가 있는 캐릭터는 0점이어도 넣는다.
export function characterTotals(state: RootState, weekKey: string, nowMs: number, dummies: DummyParticipant[]): Record<string, number> {
  const totals: Record<string, number> = {}
  for (const participant of dummies) {
    totals[participant.characterId] = (totals[participant.characterId] ?? 0) + dummyScoreAt(participant, weekKey, nowMs)
  }
  for (const characterId of new Set(state.ledger.map(characterIdOf))) {
    const mine = weeklyAffinity(state.ledger, characterId, weekKey)
    if (mine > 0) {
      totals[characterId] = (totals[characterId] ?? 0) + mine
    }
  }
  return totals
}

function characterIdOf(grant: AffinityGrant): string {
  return grant.characterId
}

// 캐릭터 순위: 점수 내림차순 → 안정 ID 순.
// D12의 '최초 도달 시각'은 캐릭터 합산에는 쓰지 않는다: 더미 점수가 주 내내 계속 오르므로 합산이 지금 값에 이른 시각은 모두 '지금'이다.
export function rankCharacters(totals: Record<string, number>): CharacterRank[] {
  const ranked: CharacterRank[] = []
  for (const [characterId, score] of Object.entries(totals)) {
    ranked.push({ characterId, score })
  }
  ranked.sort(compareCharacters)
  return ranked
}

function compareCharacters(left: CharacterRank, right: CharacterRank): number {
  if (right.score !== left.score) {
    return right.score - left.score
  }
  return left.characterId.localeCompare(right.characterId)
}

// 한 캐릭터 안의 개인 기여도 순위(D12). 나는 그 캐릭터의 점수가 0이어도 목록에 넣는다(05-2 '0점이면 0 표시').
export function contributionRanking(
  state: RootState,
  characterId: string,
  weekKey: string,
  nowMs: number,
  dummies: DummyParticipant[],
): ContributionEntry[] {
  const entries: ContributionEntry[] = []
  for (const participant of dummies) {
    if (participant.characterId !== characterId) {
      continue
    }
    const score = dummyScoreAt(participant, weekKey, nowMs)
    entries.push({
      id: participant.id,
      nickname: participant.nickname,
      score,
      reachedAtMs: dummyReachedAtMs(participant, weekKey, score),
      isMe: false,
    })
  }
  if (state.user !== null) {
    entries.push({
      id: state.user.id,
      nickname: state.user.nickname,
      score: weeklyAffinity(state.ledger, characterId, weekKey),
      reachedAtMs: myReachedAtMs(state.ledger, characterId, weekKey),
      isMe: true,
    })
  }
  entries.sort(compareContributions)
  return entries
}

function compareContributions(left: ContributionEntry, right: ContributionEntry): number {
  if (right.score !== left.score) {
    return right.score - left.score
  }
  if (left.reachedAtMs !== right.reachedAtMs) {
    return left.reachedAtMs - right.reachedAtMs
  }
  return left.id.localeCompare(right.id)
}

// 순위 목록에서 내 순위(1부터). 내가 없으면 null.
export function myRankIn(entries: ContributionEntry[]): number | null {
  const index = entries.findIndex(isMine)
  if (index < 0) {
    return null
  }
  return index + 1
}

function isMine(entry: ContributionEntry): boolean {
  return entry.isMe
}

// 개인 순위 보상: 1~3위, 점수가 양수일 때만(D12).
export function rankReward(rank: number, score: number): number {
  if (score <= 0) {
    return 0
  }
  return RANK_REWARDS[rank - 1] ?? 0
}

// 05-2 기여 내역: 그 주 그 캐릭터의 유효 지급을 묶음별로 더한다.
export function contributionBreakdown(ledger: AffinityGrant[], characterId: string, weekKey: string): Record<ContributionCategory, number> {
  const sums: Record<ContributionCategory, number> = { learning: 0, mission: 0, review: 0, chat: 0 }
  for (const grant of ledger) {
    if (grant.characterId !== characterId || grant.weekKey !== weekKey || !grant.rankingEligible) {
      continue
    }
    const category = CATEGORY_OF[grant.kind]
    if (category !== null) {
      sums[category] += grant.amount
    }
  }
  return sums
}

// 05-2 요일 줄: 그 주 그 캐릭터로 기여한 KST 날짜.
export function contributionDays(ledger: AffinityGrant[], characterId: string, weekKey: string): Set<string> {
  const days = new Set<string>()
  for (const grant of ledger) {
    if (grant.characterId === characterId && grant.weekKey === weekKey && grant.rankingEligible) {
      days.add(grant.dateKey)
    }
  }
  return days
}

// 그 주에 내가 양수 점수로 기여한 캐릭터(순위 보상 대상 후보).
export function myContributedCharacters(ledger: AffinityGrant[], weekKey: string): string[] {
  const ids: string[] = []
  for (const grant of ledger) {
    if (grant.weekKey !== weekKey || !grant.rankingEligible || ids.includes(grant.characterId)) {
      continue
    }
    ids.push(grant.characterId)
  }
  return ids
}

// 순위 보상의 원장 키(05.1 weekId + characterId + userId).
export function rankRewardKey(weekKey: string, characterId: string, userId: string): string {
  return `rank:${weekKey}:${characterId}:${userId}`
}
