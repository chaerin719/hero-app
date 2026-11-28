// 일·주·월 경계 처리. 모든 액션 직전과 열린 화면의 1초 tick에서 호출한다.
// 기준: 명세 07.1 시간 이벤트 표, 05.3, D07(월 추가 토큰), architecture-decisions C2.
// 놓친 날짜만큼 누적 지급하지 않는다: 경계를 몇 번 넘었든 현재 날짜 기준으로 한 번만 재설정한다(07.1).

import { weeklyAffinity } from './affinity'
import { ensureTodayMissions } from './mission'
import { renewMonthlyTokens } from './plan'
import { DAILY_FREE_TOKENS, SUPER_DAILY_CHATS, type RootState, type WeeklySnapshot } from './state'
import { kstDateKey, kstMonthKey, kstWeekKey } from './time'

// 캐릭터 id → 더미 참가자 주간 점수 합(D4). 로컬 사용자 점수와 분리해서 더한다.
export type DummyWeeklyScores = Record<string, number>

function resetDaily(state: RootState): RootState {
  return {
    ...state,
    wallet: {
      ...state.wallet,
      dailyTokens: DAILY_FREE_TOKENS,
      superChatRemaining: SUPER_DAILY_CHATS,
      fullUsedToday: 0,
    },
    completedAdIdsToday: [],
  }
}

export function weeklyCharacterTotals(state: RootState, weekKey: string, dummy: DummyWeeklyScores): Record<string, number> {
  const totals: Record<string, number> = { ...dummy }
  const characterIds = new Set(state.ledger.map((grant) => grant.characterId))
  for (const characterId of characterIds) {
    const local = weeklyAffinity(state.ledger, characterId, weekKey)
    totals[characterId] = (totals[characterId] ?? 0) + local
  }
  return totals
}

// 동점은 안정 ID 순(D12). TODO(5-8): 동일 점수 최초 도달 시각 비교.
function winnerOf(totals: Record<string, number>): string {
  const ranked = Object.entries(totals).sort((left, right) => {
    if (right[1] !== left[1]) {
      return right[1] - left[1]
    }
    return left[0].localeCompare(right[0])
  })
  const first = ranked[0]
  if (first === undefined) {
    throw new Error('랭킹 참가자가 없다')
  }
  return first[0]
}

function closeWeek(state: RootState, weekKey: string, dummy: DummyWeeklyScores): RootState {
  const alreadyClosed = state.weeklySnapshots.some((snapshot) => snapshot.weekKey === weekKey)
  if (alreadyClosed) {
    return state
  }
  const characterTotals = weeklyCharacterTotals(state, weekKey, dummy)
  const snapshot: WeeklySnapshot = {
    weekKey,
    characterTotals,
    winnerCharacterId: winnerOf(characterTotals),
  }
  // TODO(5-8): 개인 1~3위 보상(+200/+100/+50, RANK_REWARD)을 원장에 1회 지급.
  return {
    ...state,
    weeklySnapshots: [...state.weeklySnapshots, snapshot],
    weeklyResult: { kind: 'pending', weekKey },
  }
}

// 기간 상태 전이:
// | 지금 상태      | 사건             | 다음 상태                                      |
// | periods 없음   | 첫 동기화        | 현재 날짜·주차 기록                            |
// | 같은 날짜      | 동기화           | 그대로                                         |
// | 이전 날짜      | 동기화           | 일일 재설정, 날짜 갱신                         |
// | 이전 주차      | 동기화           | 일일 재설정 + 지난 주 마감(스냅샷·결과 대기)   |
// | 이전 달        | 동기화           | 일일 재설정 + 월 추가 토큰 갱신(D07)           |
// 주·달 경계는 날짜 경계와 함께 오므로 날짜가 바뀐 분기 안에서 본다. 지난 달 = 지난 날짜 키의 'YYYY-MM'.
// 어느 경우든 끝에 오늘 미션 목록을 맞춘다(05.3). 이미 오늘 목록이면 같은 객체를 돌려줘 저장이 일어나지 않는다.
export function syncPeriods(state: RootState, nowMs: number, dummy: DummyWeeklyScores): RootState {
  const dateKey = kstDateKey(nowMs)
  const weekKey = kstWeekKey(nowMs)
  const previous = state.periods
  if (previous === null) {
    return ensureTodayMissions({ ...state, periods: { dateKey, weekKey } }, dateKey)
  }
  if (previous.dateKey === dateKey) {
    return ensureTodayMissions(state, dateKey)
  }

  let next = resetDaily(state)
  if (previous.weekKey !== weekKey && state.user !== null) {
    next = closeWeek(next, previous.weekKey, dummy)
  }
  if (previous.dateKey.slice(0, 7) !== kstMonthKey(nowMs)) {
    next = renewMonthlyTokens(next)
  }
  return ensureTodayMissions({ ...next, periods: { dateKey, weekKey } }, dateKey)
}
