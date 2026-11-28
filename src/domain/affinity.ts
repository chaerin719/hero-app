// 호감도 지급 원장: 지급은 이 파일의 grantAffinity 한 곳에서만 한다.
// 기준: 명세 05.1(유일 키·누적/일일/주간 계산), 05.2(다단계 진급은 최종 레벨 하나), architecture-decisions B1·B3.

import { levelOf } from './level'
import type { AffinityGrant, GrantKind, RootState } from './state'
import { kstDateKey, kstWeekKey } from './time'

export type GrantInput = {
  key: string
  kind: GrantKind
  characterId: string
  amount: number
}

export type GrantResult = { kind: 'granted'; amount: number } | { kind: 'duplicate'; amount: 0 }

// 순위 보상(D08)과 준비 상태 지급은 주간 랭킹 점수에 넣지 않는다.
const RANKING_EXCLUDED: GrantKind[] = ['RANK_REWARD', 'PREPARED']

export function totalAffinity(ledger: AffinityGrant[], characterId: string): number {
  let sum = 0
  for (const grant of ledger) {
    if (grant.characterId === characterId) {
      sum += grant.amount
    }
  }
  return sum
}

export function weeklyAffinity(ledger: AffinityGrant[], characterId: string, weekKey: string): number {
  let sum = 0
  for (const grant of ledger) {
    if (grant.characterId === characterId && grant.weekKey === weekKey && grant.rankingEligible) {
      sum += grant.amount
    }
  }
  return sum
}

export function dailyAffinity(ledger: AffinityGrant[], characterId: string, dateKey: string): number {
  let sum = 0
  for (const grant of ledger) {
    if (grant.characterId === characterId && grant.dateKey === dateKey && grant.rankingEligible) {
      sum += grant.amount
    }
  }
  return sum
}

// 같은 key가 이미 있으면 지급하지 않는다(Stripe idempotency key 방식, B3).
// 레벨 상태 전이:
// | 지금 상태 | 사건                      | 다음 상태                         |
// | 아무 상태 | 지급 후 레벨이 그대로     | 그대로                            |
// | none      | 지급 후 레벨이 올라감     | pending(출발 = 지급 전 레벨, 최종 레벨) |
// | pending   | 지급 후 레벨이 올라감     | pending(출발 유지, 최종 레벨) — 다단계도 팝업 하나(E11) |
export function grantAffinity(
  state: RootState,
  input: GrantInput,
  nowMs: number,
): { state: RootState; result: GrantResult } {
  const exists = state.ledger.some((grant) => grant.key === input.key)
  if (exists) {
    return { state, result: { kind: 'duplicate', amount: 0 } }
  }

  const before = levelOf(totalAffinity(state.ledger, input.characterId))
  const grant: AffinityGrant = {
    key: input.key,
    kind: input.kind,
    characterId: input.characterId,
    amount: input.amount,
    at: new Date(nowMs).toISOString(),
    dateKey: kstDateKey(nowMs),
    weekKey: kstWeekKey(nowMs),
    rankingEligible: !RANKING_EXCLUDED.includes(input.kind),
  }
  const ledger = [...state.ledger, grant]
  const after = levelOf(totalAffinity(ledger, input.characterId))

  let levelUp = state.levelUp
  if (after > before) {
    let fromLevel = before
    if (state.levelUp.kind === 'pending' && state.levelUp.characterId === input.characterId) {
      fromLevel = state.levelUp.fromLevel
    }
    levelUp = { kind: 'pending', characterId: input.characterId, fromLevel, level: after }
  }

  return {
    state: { ...state, ledger, levelUp },
    result: { kind: 'granted', amount: input.amount },
  }
}

// 오늘 정식 학습(학습 완료·복습 완료)을 한 날로 기록한다. 연속 학습 계산(5-4)이 이 집합을 쓴다.
export function recordActivityDay(state: RootState, nowMs: number): RootState {
  const dateKey = kstDateKey(nowMs)
  if (state.activityDays.includes(dateKey)) {
    return state
  }
  return { ...state, activityDays: [...state.activityDays, dateKey] }
}
