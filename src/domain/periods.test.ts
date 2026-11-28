// 기간 동기화 시험. 기준: 명세 07.1 시간 이벤트, QA Q21·Q27.
import { describe, expect, it } from 'vitest'
import { onboardedFixture } from './fixtures'
import { syncPeriods } from './periods'

const DUMMY = { gojo_satoru: 500, itadori_yuji: 900 }

describe('syncPeriods', () => {
  it('자정이 지나면 무료 토큰 3·광고 0으로, 채팅 이용권은 유지', () => {
    const before = Date.parse('2026-11-25T14:59:00Z')
    const after = Date.parse('2026-11-25T15:00:01Z')
    const synced = syncPeriods(onboardedFixture(), before, DUMMY)
    const used = { ...synced, wallet: { ...synced.wallet, dailyTokens: 1, freeChatCredits: 2 }, completedAdIdsToday: ['ad1', 'ad2'] }
    const next = syncPeriods(used, after, DUMMY)
    expect(next.wallet.dailyTokens).toBe(3)
    expect(next.completedAdIdsToday).toEqual([])
    expect(next.wallet.freeChatCredits).toBe(2)
  })

  it('주가 바뀌면 지난 주 스냅샷 1개와 결과 대기, 다시 동기화해도 1개', () => {
    const sunday = Date.parse('2026-11-29T14:58:00Z')
    const monday = Date.parse('2026-11-29T15:00:01Z')
    const synced = syncPeriods(onboardedFixture(), sunday, DUMMY)
    const crossed = syncPeriods(synced, monday, DUMMY)
    const again = syncPeriods(crossed, monday + 1000, DUMMY)
    expect(again.weeklySnapshots).toHaveLength(1)
    expect(again.weeklySnapshots[0]?.weekKey).toBe('2026-11-23')
    expect(again.weeklySnapshots[0]?.winnerCharacterId).toBe('itadori_yuji')
    expect(again.weeklyResult).toEqual({ kind: 'pending', weekKey: '2026-11-23' })
  })
})
