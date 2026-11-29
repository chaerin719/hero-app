// 일·주·월 경계 처리. 모든 액션 직전과 열린 화면의 1초 tick에서 호출한다.
// 기준: 명세 07.1 시간 이벤트 표, 05.3, D07(월 추가 토큰), D08·D12(주간 마감 순위 보상), architecture-decisions C2.
// 놓친 날짜만큼 누적 지급하지 않는다: 경계를 몇 번 넘었든 현재 날짜 기준으로 한 번만 재설정한다(07.1).

import { grantAffinity } from './affinity'
import { ensureTodayMissions } from './mission'
import { renewMonthlyTokens } from './plan'
import {
  characterTotals,
  contributionRanking,
  myContributedCharacters,
  myRankIn,
  rankCharacters,
  rankReward,
  rankRewardKey,
  type DummyParticipant,
} from './ranking'
import { DAILY_FREE_TOKENS, SUPER_DAILY_CHATS, type MyWeeklyResult, type RootState, type WeeklySnapshot } from './state'
import { kstDateKey, kstMonthKey, kstWeekKey, kstWeekStartMs, WEEK_MS } from './time'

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

// 지난 주 마감(07.1 월요일 00:00): 마감 시각 기준 점수로 스냅샷·우승 지정, 내가 기여한 캐릭터마다 개인 1~3위 보상을 원장에 1회 지급(D08).
// 보상 키가 주차·캐릭터·사용자라 새로고침·재동기화에도 두 번 지급하지 않는다(Q27). 보상은 rankingEligible이 아니어서 새 주 점수에 들지 않는다(Q28).
function closeWeek(state: RootState, weekKey: string, dummies: DummyParticipant[], nowMs: number): RootState {
  const alreadyClosed = state.weeklySnapshots.some((snapshot) => snapshot.weekKey === weekKey)
  if (alreadyClosed || state.user === null) {
    return state
  }
  const closedAtMs = kstWeekStartMs(weekKey) + WEEK_MS
  const totals = characterTotals(state, weekKey, closedAtMs, dummies)
  const winner = rankCharacters(totals)[0]
  if (winner === undefined) {
    return state
  }

  let next = state
  const myResults: MyWeeklyResult[] = []
  for (const characterId of myContributedCharacters(state.ledger, weekKey)) {
    const entries = contributionRanking(state, characterId, weekKey, closedAtMs, dummies)
    const rank = myRankIn(entries)
    const mine = entries.find((entry) => entry.isMe)
    if (rank === null || mine === undefined) {
      continue
    }
    const reward = rankReward(rank, mine.score)
    if (reward > 0) {
      next = grantAffinity(
        next,
        { key: rankRewardKey(weekKey, characterId, state.user.id), kind: 'RANK_REWARD', characterId, amount: reward },
        nowMs,
      ).state
    }
    myResults.push({ characterId, score: mine.score, rank, reward })
  }

  const snapshot: WeeklySnapshot = {
    weekKey,
    characterTotals: totals,
    winnerCharacterId: winner.characterId,
    myResults,
  }
  return {
    ...next,
    weeklySnapshots: [...next.weeklySnapshots, snapshot],
    weeklyResult: { kind: 'pending', weekKey },
  }
}

// 기간 상태 전이:
// | 지금 상태      | 사건             | 다음 상태                                      |
// | periods 없음   | 첫 동기화        | 현재 날짜·주차 기록                            |
// | 같은 날짜      | 동기화           | 그대로                                         |
// | 이전 날짜      | 동기화           | 일일 재설정, 날짜 갱신                         |
// | 이전 주차      | 동기화           | 일일 재설정 + 지난 주 마감(스냅샷·순위 보상·결과 대기) |
// | 이전 달        | 동기화           | 일일 재설정 + 월 추가 토큰 갱신(D07)           |
// 주·달 경계는 날짜 경계와 함께 오므로 날짜가 바뀐 분기 안에서 본다. 지난 달 = 지난 날짜 키의 'YYYY-MM'.
// 어느 경우든 끝에 오늘 미션 목록을 맞춘다(05.3). 이미 오늘 목록이면 같은 객체를 돌려줘 저장이 일어나지 않는다.
export function syncPeriods(state: RootState, nowMs: number, dummies: DummyParticipant[]): RootState {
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
  if (previous.weekKey !== weekKey) {
    next = closeWeek(next, previous.weekKey, dummies, nowMs)
  }
  if (previous.dateKey.slice(0, 7) !== kstMonthKey(nowMs)) {
    next = renewMonthlyTokens(next)
  }
  return ensureTodayMissions({ ...next, periods: { dateKey, weekKey } }, dateKey)
}
