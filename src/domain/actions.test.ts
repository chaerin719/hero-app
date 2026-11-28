// 온보딩·저장·요금제·시계 시험(채팅은 chat.test.ts).
// 기준: 명세 QA Q01·Q02·Q12·Q30, D01·D07, architecture-decisions D3.
import { describe, expect, it } from 'vitest'
import { clockNow, startClockOnInput } from './clock'
import { onboardedFixture } from './fixtures'
import { completeOnboarding } from './onboarding'
import { changePlan } from './plan'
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
