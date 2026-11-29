// 요금제 전환·월 추가 토큰 시험. 기준: 명세 06.1, D07, QA Q26·Q30, E13.
import { describe, expect, it } from 'vitest'
import { onboardedFixture } from './fixtures'
import { syncPeriods } from './periods'
import type { DummyParticipant } from './ranking'
import { changePlan } from './plan'
import type { RootState } from './state'

const DUMMY: DummyParticipant[] = [{ id: 'dummy', nickname: '더미', characterId: 'gojo_satoru', weeklyScore: 500 }]

const NOV_29 = Date.parse('2026-11-29T03:00:00Z')

const DEC_1_AFTER_MIDNIGHT = Date.parse('2026-11-30T15:00:01Z')

function synced(nowMs: number): RootState {
  return syncPeriods(onboardedFixture(), nowMs, DUMMY)
}

function planOf(state: RootState) {
  return state.user?.planId
}

describe('요금제 전환(D07)', () => {
  it('같은 요금제 재선택은 상태를 바꾸지 않는다(E13)', () => {
    const start = synced(NOV_29)
    const out = changePlan(start, 'FREE')
    expect(out.result).toEqual({ kind: 'samePlan' })
    expect(out.state).toBe(start)
  })

  it('FREE → SUPER → FREE → SUPER 반복해도 이번 달 추가 토큰은 100개만', () => {
    const toSuper = changePlan(synced(NOV_29), 'SUPER')
    const toFree = changePlan(toSuper.state, 'FREE')
    const again = changePlan(toFree.state, 'SUPER')
    expect(toSuper.result).toEqual({ kind: 'changed', grantedTokens: 100 })
    expect(toFree.result).toEqual({ kind: 'changed', grantedTokens: 0 })
    expect(toFree.state.wallet.monthlyTokens).toBe(100)
    expect(again.result).toEqual({ kind: 'changed', grantedTokens: 0 })
    expect(again.state.wallet.monthlyTokens).toBe(100)
    expect(planOf(again.state)).toBe('SUPER')
  })

  it('SUPER에서 쓴 뒤 PREMIUM 상향은 한도 차액 +200만', () => {
    const toSuper = changePlan(synced(NOV_29), 'SUPER')
    const spent = { ...toSuper.state, wallet: { ...toSuper.state.wallet, monthlyTokens: 40 } }
    const toPremium = changePlan(spent, 'PREMIUM')
    expect(toPremium.result).toEqual({ kind: 'changed', grantedTokens: 200 })
    expect(toPremium.state.wallet.monthlyTokens).toBe(240)
  })

  it('전환해도 오늘 SUPER 채팅 사용량·FREE 이용권·전체 영상 사용량은 그대로', () => {
    const start = synced(NOV_29)
    const used = { ...start, wallet: { ...start.wallet, freeChatCredits: 2, superChatRemaining: 1, fullUsedToday: 1 } }
    const toSuper = changePlan(used, 'SUPER')
    const toFree = changePlan(toSuper.state, 'FREE')
    const backToSuper = changePlan(toFree.state, 'SUPER')
    expect(backToSuper.state.wallet.freeChatCredits).toBe(2)
    expect(backToSuper.state.wallet.superChatRemaining).toBe(1)
    expect(backToSuper.state.wallet.fullUsedToday).toBe(1)
  })
})

describe('월 경계(D07)', () => {
  it('새 달이 되면 남은 추가 토큰은 만료되고 지금 요금제 한도로 새로 받는다', () => {
    const toSuper = changePlan(synced(NOV_29), 'SUPER')
    const spent = { ...toSuper.state, wallet: { ...toSuper.state.wallet, monthlyTokens: 30 } }
    const december = syncPeriods(spent, DEC_1_AFTER_MIDNIGHT, DUMMY)
    expect(december.wallet.monthlyTokens).toBe(100)
    expect(december.periods?.dateKey).toBe('2026-12-01')
  })

  it('새 달 지급 뒤 같은 달 재동기화·재선택으로 다시 받지 않는다', () => {
    const toSuper = changePlan(synced(NOV_29), 'SUPER')
    const december = syncPeriods(toSuper.state, DEC_1_AFTER_MIDNIGHT, DUMMY)
    const again = syncPeriods(december, DEC_1_AFTER_MIDNIGHT + 60_000, DUMMY)
    const toFree = changePlan(again, 'FREE')
    const backToSuper = changePlan(toFree.state, 'SUPER')
    expect(again.wallet.monthlyTokens).toBe(100)
    expect(backToSuper.state.wallet.monthlyTokens).toBe(100)
  })

  it('하향한 달의 다음 달은 새 요금제(FREE) 기준으로 갱신한다', () => {
    const toPremium = changePlan(synced(NOV_29), 'PREMIUM')
    const toFree = changePlan(toPremium.state, 'FREE')
    const december = syncPeriods(toFree.state, DEC_1_AFTER_MIDNIGHT, DUMMY)
    expect(toFree.state.wallet.monthlyTokens).toBe(300)
    expect(december.wallet.monthlyTokens).toBe(0)
  })

  it('같은 달 안의 자정은 추가 토큰을 건드리지 않는다', () => {
    const toSuper = changePlan(synced(NOV_29), 'SUPER')
    const spent = { ...toSuper.state, wallet: { ...toSuper.state.wallet, monthlyTokens: 30 } }
    const nextDay = syncPeriods(spent, Date.parse('2026-11-29T15:00:01Z'), DUMMY)
    expect(nextDay.wallet.monthlyTokens).toBe(30)
  })
})
