// 온보딩·저장·복습·채팅·요금제·시계 시험.
// 기준: 명세 QA Q01·Q02·Q12·Q14·Q23·Q25·Q30, D01·D07, architecture-decisions D3.
import { describe, expect, it } from 'vitest'
import { totalAffinity } from './affinity'
import { clockNow, startClockOnInput } from './clock'
import { completeChat, grantAdCredit } from './chat'
import { onboardedFixture } from './fixtures'
import { completeOnboarding } from './onboarding'
import { changePlan } from './plan'
import { completeReview } from './review'
import { toggleSaved } from './saved'
import { createInitialState } from './state'

const NOW = Date.parse('2026-11-25T03:00:00Z')

describe('온보딩', () => {
  it('공백 닉네임은 저장하지 않는다', () => {
    const input = { userId: 'u1', animeId: 'jujutsu_kaisen', characterId: 'gojo_satoru', nickname: '   ' }
    const { state, result } = completeOnboarding(createInitialState(), input)
    expect(result).toEqual({ kind: 'invalidNickname' })
    expect(state.user).toBeNull()
  })

  it('닉네임 앞뒤 공백을 지우고 저장한다', () => {
    const input = { userId: 'u1', animeId: 'jujutsu_kaisen', characterId: 'gojo_satoru', nickname: ' 영웅 ' }
    const { state } = completeOnboarding(createInitialState(), input)
    expect(state.user?.nickname).toBe('영웅')
    expect(state.user?.planId).toBe('FREE')
  })
})

describe('저장', () => {
  it('같은 항목을 두 번 누르면 저장 후 해제된다', () => {
    const item = { type: 'word' as const, itemId: 'w1', animeId: 'jujutsu_kaisen', episodeId: null }
    const saved = toggleSaved(onboardedFixture(), item, NOW)
    const removed = toggleSaved(saved, item, NOW)
    expect(saved.saved).toHaveLength(1)
    expect(removed.saved).toHaveLength(0)
  })
})

describe('복습', () => {
  it('하루 최초 완료는 +30 +30, 재완료는 0', () => {
    const first = completeReview(onboardedFixture(), NOW)
    const again = completeReview(first.state, NOW)
    expect(first.result).toEqual({ review: 30, mission: 30 })
    expect(again.result).toEqual({ review: 0, mission: 0 })
    expect(totalAffinity(again.state.ledger, 'gojo_satoru')).toBe(60)
  })
})

describe('채팅', () => {
  it('FREE 이용권 1개로 정상 응답하면 이용권 0, +5', () => {
    const fixture = onboardedFixture()
    const withCredit = { ...fixture, wallet: { ...fixture.wallet, freeChatCredits: 1 } }
    const exchange = {
      requestId: 'r1',
      characterId: 'gojo_satoru',
      nextNodeId: 'n2',
      userMessage: { japanese: 'はい', reading: 'はい', korean: '네' },
      reply: { japanese: 'うん', reading: 'うん', korean: '응' },
    }
    const { state, result } = completeChat(withCredit, exchange, NOW)
    expect(result).toEqual({ kind: 'completed' })
    expect(state.wallet.freeChatCredits).toBe(0)
    expect(totalAffinity(state.ledger, 'gojo_satoru')).toBe(5)
  })

  it('광고 완료는 하루 5회까지 이용권 +1', () => {
    let state = onboardedFixture()
    for (let count = 0; count < 5; count += 1) {
      state = grantAdCredit(state).state
    }
    const sixth = grantAdCredit(state)
    expect(state.wallet.freeChatCredits).toBe(5)
    expect(sixth.result).toEqual({ kind: 'limitReached' })
  })
})

describe('요금제', () => {
  it('SUPER 가입 +100, 같은 달 PREMIUM 상향은 차액 +200, 재선택은 무변경', () => {
    const toSuper = changePlan(onboardedFixture(), 'SUPER')
    const toPremium = changePlan(toSuper.state, 'PREMIUM')
    const same = changePlan(toPremium.state, 'PREMIUM')
    expect(toSuper.state.wallet.monthlyTokens).toBe(100)
    expect(toPremium.state.wallet.monthlyTokens).toBe(300)
    expect(same.result).toEqual({ kind: 'samePlan' })
  })
})

describe('시계', () => {
  it('멈춘 시계는 첫 입력부터 흐른다', () => {
    const frozen = { kind: 'frozen' as const, atMs: 1000 }
    expect(clockNow(frozen, 50_000)).toBe(1000)
    const running = startClockOnInput(frozen, 50_000)
    expect(clockNow(running, 53_000)).toBe(4000)
  })
})
