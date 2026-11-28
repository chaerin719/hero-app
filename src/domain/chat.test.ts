// 채팅 이용권·광고·완료 보상 시험.
// 기준: 명세 06.3, E08·E09, QA Q23(정상 응답 1회)·Q24(실패 무차감, 같은 requestId 이중 지급 없음)·Q25(광고)·Q26(SUPER·PREMIUM).
import { describe, expect, it } from 'vitest'
import { totalAffinity } from './affinity'
import { adsWatchedToday, chatAccess, chatGate, completeChat, grantAdCredit, type ChatExchange } from './chat'
import { onboardedFixture } from './fixtures'
import { syncPeriods } from './periods'
import type { PlanId, RootState } from './state'

const NOW = Date.parse('2026-11-25T03:00:00Z')

function exchange(requestId: string): ChatExchange {
  return {
    requestId,
    characterId: 'gojo_satoru',
    nextNodeId: 'n2',
    userMessage: { japanese: 'はい', reading: 'はい', korean: '네' },
    reply: { japanese: 'うん', reading: 'うん', korean: '응' },
  }
}

function withPlan(planId: PlanId): RootState {
  const fixture = onboardedFixture()
  if (fixture.user === null) {
    throw new Error('fixture에 사용자가 없다')
  }
  return { ...fixture, user: { ...fixture.user, planId } }
}

function withFreeCredits(credits: number): RootState {
  const fixture = onboardedFixture()
  return { ...fixture, wallet: { ...fixture.wallet, freeChatCredits: credits } }
}

describe('채팅 완료', () => {
  it('FREE 이용권 1개로 정상 응답하면 이용권 0, +5°, 메시지 2개, 다음 노드', () => {
    const { state, result } = completeChat(withFreeCredits(1), exchange('r1'), NOW)
    expect(result).toEqual({ kind: 'completed' })
    expect(state.wallet.freeChatCredits).toBe(0)
    expect(totalAffinity(state.ledger, 'gojo_satoru')).toBe(5)
    expect(state.chats.gojo_satoru?.messages).toHaveLength(2)
    expect(state.chats.gojo_satoru?.currentNodeId).toBe('n2')
  })

  it('같은 requestId를 다시 보내면 차감·지급 없음', () => {
    const first = completeChat(withFreeCredits(2), exchange('r1'), NOW)
    const again = completeChat(first.state, exchange('r1'), NOW)
    expect(again.result).toEqual({ kind: 'duplicate' })
    expect(again.state.wallet.freeChatCredits).toBe(1)
    expect(totalAffinity(again.state.ledger, 'gojo_satoru')).toBe(5)
    expect(again.state.chats.gojo_satoru?.messages).toHaveLength(2)
  })

  it('이용권 0이면 차감·지급·메시지 없음', () => {
    const { state, result } = completeChat(withFreeCredits(0), exchange('r1'), NOW)
    expect(result).toEqual({ kind: 'noCredit' })
    expect(state.ledger).toHaveLength(0)
    expect(state.chats.gojo_satoru).toBeUndefined()
  })

  it('SUPER는 하루 5회에서 차감하고 6번째는 막힌다, 자정에 5회로', () => {
    let state = withPlan('SUPER')
    for (let count = 1; count <= 5; count += 1) {
      state = completeChat(state, exchange(`r${count}`), NOW).state
    }
    const sixth = completeChat(state, exchange('r6'), NOW)
    expect(sixth.result).toEqual({ kind: 'noCredit' })
    expect(chatGate(state)).toEqual({ kind: 'dailyLimit' })
    const synced = syncPeriods(syncPeriods(state, NOW, {}), NOW + 24 * 60 * 60 * 1000, {})
    expect(chatAccess(synced)).toEqual({ kind: 'count', remaining: 5 })
  })

  it('PREMIUM은 무제한·차감 없음', () => {
    const { state, result } = completeChat(withPlan('PREMIUM'), exchange('r1'), NOW)
    expect(result).toEqual({ kind: 'completed' })
    expect(chatAccess(state)).toEqual({ kind: 'unlimited' })
    expect(chatGate(state)).toEqual({ kind: 'open' })
  })
})

describe('채팅 진입 조건', () => {
  it('FREE 0회는 광고, 1회 이상은 열림', () => {
    expect(chatGate(withFreeCredits(0))).toEqual({ kind: 'needAd' })
    expect(chatGate(withFreeCredits(1))).toEqual({ kind: 'open' })
  })
})

describe('광고 이용권', () => {
  it('광고 완료는 이용권 +1, 같은 adId 연속 호출은 무지급', () => {
    const first = grantAdCredit(onboardedFixture(), 'ad1')
    const again = grantAdCredit(first.state, 'ad1')
    expect(first.result).toEqual({ kind: 'granted' })
    expect(again.result).toEqual({ kind: 'duplicate' })
    expect(again.state.wallet.freeChatCredits).toBe(1)
    expect(adsWatchedToday(again.state)).toBe(1)
  })

  it('하루 5회까지, 6번째는 제한', () => {
    let state = onboardedFixture()
    for (let count = 1; count <= 5; count += 1) {
      state = grantAdCredit(state, `ad${count}`).state
    }
    const sixth = grantAdCredit(state, 'ad6')
    expect(state.wallet.freeChatCredits).toBe(5)
    expect(sixth.result).toEqual({ kind: 'limitReached' })
    expect(sixth.state.wallet.freeChatCredits).toBe(5)
  })

  it('자정이 지나면 광고 횟수는 0, 이용권은 남는다', () => {
    const watched = grantAdCredit(syncPeriods(onboardedFixture(), NOW, {}), 'ad1').state
    const next = syncPeriods(watched, NOW + 24 * 60 * 60 * 1000, {})
    expect(adsWatchedToday(next)).toBe(0)
    expect(next.wallet.freeChatCredits).toBe(1)
  })
})
