// 기간 동기화 시험. 기준: 명세 07.1 시간 이벤트, QA Q21·Q27·Q28, D08·D12.
import { describe, expect, it } from 'vitest'
import { grantAffinity, totalAffinity, weeklyAffinity } from './affinity'
import { onboardedFixture } from './fixtures'
import { syncPeriods } from './periods'
import type { DummyParticipant } from './ranking'
import type { RootState } from './state'

const DUMMIES: DummyParticipant[] = [
  { id: 'd1', nickname: '하나', characterId: 'gojo_satoru', weeklyScore: 210 },
  { id: 'd2', nickname: '둘', characterId: 'gojo_satoru', weeklyScore: 140 },
  { id: 'd3', nickname: '셋', characterId: 'itadori_yuji', weeklyScore: 900 },
]

// 2026-11-29(일) 23:58 KST, 다음 주 월요일 00:00:01 KST.
const SUNDAY = Date.parse('2026-11-29T14:58:00Z')
const MONDAY = Date.parse('2026-11-29T15:00:01Z')

function withWeeklyScore(state: RootState, amount: number, atMs: number): RootState {
  return grantAffinity(state, { key: `content:CLIP:gojo_satoru:c${amount}`, kind: 'CLIP', characterId: 'gojo_satoru', amount }, atMs).state
}

describe('syncPeriods', () => {
  it('자정이 지나면 무료 토큰 3·광고 0으로, 채팅 이용권은 유지', () => {
    const before = Date.parse('2026-11-25T14:59:00Z')
    const after = Date.parse('2026-11-25T15:00:01Z')
    const synced = syncPeriods(onboardedFixture(), before, DUMMIES)
    const used = { ...synced, wallet: { ...synced.wallet, dailyTokens: 1, freeChatCredits: 2 }, completedAdIdsToday: ['ad1', 'ad2'] }
    const next = syncPeriods(used, after, DUMMIES)
    expect(next.wallet.dailyTokens).toBe(3)
    expect(next.completedAdIdsToday).toEqual([])
    expect(next.wallet.freeChatCredits).toBe(2)
  })

  it('주가 바뀌면 지난 주 스냅샷 1개·우승·결과 대기, 다시 동기화해도 1개(Q27)', () => {
    const synced = syncPeriods(withWeeklyScore(onboardedFixture(), 150, SUNDAY), SUNDAY, DUMMIES)
    const crossed = syncPeriods(synced, MONDAY, DUMMIES)
    const again = syncPeriods(crossed, MONDAY + 1000, DUMMIES)
    expect(again.weeklySnapshots).toHaveLength(1)
    expect(again.weeklySnapshots[0]?.weekKey).toBe('2026-11-23')
    expect(again.weeklySnapshots[0]?.characterTotals).toEqual({ gojo_satoru: 500, itadori_yuji: 900 })
    expect(again.weeklySnapshots[0]?.winnerCharacterId).toBe('itadori_yuji')
    expect(again.weeklyResult).toEqual({ kind: 'pending', weekKey: '2026-11-23' })
  })

  it('개인 2위면 +100°를 원장에 한 번만, 새 주 점수에는 넣지 않는다(Q27·Q28·D08)', () => {
    const synced = syncPeriods(withWeeklyScore(onboardedFixture(), 150, SUNDAY), SUNDAY, DUMMIES)
    const crossed = syncPeriods(synced, MONDAY, DUMMIES)
    const again = syncPeriods(syncPeriods(crossed, MONDAY + 1000, DUMMIES), MONDAY + 2000, DUMMIES)
    const rewards = again.ledger.filter((grant) => grant.kind === 'RANK_REWARD')
    expect(rewards).toHaveLength(1)
    expect(rewards[0]?.key).toBe('rank:2026-11-23:gojo_satoru:user-test')
    expect(again.weeklySnapshots[0]?.myResults).toEqual([{ characterId: 'gojo_satoru', score: 150, rank: 2, reward: 100 }])
    expect(totalAffinity(again.ledger, 'gojo_satoru')).toBe(250)
    expect(weeklyAffinity(again.ledger, 'gojo_satoru', '2026-11-30')).toBe(0)
  })

  it('동점이면 먼저 도달한 사람이 앞선다 — 더미는 주 끝에야 마감 점수에 닿는다(D12)', () => {
    const synced = syncPeriods(withWeeklyScore(onboardedFixture(), 210, SUNDAY), SUNDAY, DUMMIES)
    const crossed = syncPeriods(synced, MONDAY, DUMMIES)
    expect(crossed.weeklySnapshots[0]?.myResults).toEqual([{ characterId: 'gojo_satoru', score: 210, rank: 1, reward: 200 }])
  })

  it('이번 주 기여가 없으면 순위 보상 없이 마감만 한다(D12 양수만)', () => {
    const synced = syncPeriods(onboardedFixture(), SUNDAY, DUMMIES)
    const crossed = syncPeriods(synced, MONDAY, DUMMIES)
    expect(crossed.weeklySnapshots[0]?.myResults).toEqual([])
    expect(crossed.ledger).toHaveLength(0)
    expect(crossed.weeklyResult.kind).toBe('pending')
  })

  it('준비 지급(PREPARED)은 주간 점수가 아니라 순위 보상 대상이 아니다', () => {
    const prepared = grantAffinity(onboardedFixture(), { key: 'prepared:D', kind: 'PREPARED', characterId: 'gojo_satoru', amount: 1200 }, SUNDAY).state
    const crossed = syncPeriods(syncPeriods(prepared, SUNDAY, DUMMIES), MONDAY, DUMMIES)
    expect(crossed.weeklySnapshots[0]?.myResults).toEqual([])
    expect(crossed.weeklySnapshots[0]?.characterTotals.gojo_satoru).toBe(350)
  })
})
