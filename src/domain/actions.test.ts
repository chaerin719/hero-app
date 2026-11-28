// 온보딩·저장·요금제·시계 시험(채팅은 chat.test.ts).
// 기준: 명세 QA Q01·Q02·Q12·Q19·Q30, D01·D06·D07, architecture-decisions D3.
import { describe, expect, it } from 'vitest'
import { clockNow, startClockOnInput } from './clock'
import { onboardedFixture } from './fixtures'
import { totalAffinity } from './affinity'
import { changeLearningTarget, completeOnboarding } from './onboarding'
import { changePlan } from './plan'
import { toggleSaved } from './saved'
import { completeSession, startSession, unfinishedSession } from './session'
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

describe('학습 대상 변경(D06)', () => {
  it('같은 작품·캐릭터를 다시 고르면 무변경', () => {
    const start = onboardedFixture()
    const out = changeLearningTarget(start, 'jujutsu_kaisen', 'gojo_satoru')
    expect(out.result).toEqual({ kind: 'unchanged' })
    expect(out.state).toBe(start)
  })

  it('바꾸기 전에 시작한 세션의 보상은 시작 때 캐릭터에 귀속되고, 과거 원장은 그대로', () => {
    const started = startSession(onboardedFixture(), { contentType: 'SCRIPT', contentId: 'q1' }, NOW, 's1')
    const changed = changeLearningTarget(started.state, 'jujutsu_kaisen', 'itadori_yuji')
    const completed = completeSession(changed.state, 's1', NOW)
    expect(changed.result).toEqual({ kind: 'changed' })
    expect(completed.state.user?.selectedCharacterId).toBe('itadori_yuji')
    expect(totalAffinity(completed.state.ledger, 'gojo_satoru')).toBe(10)
    expect(totalAffinity(completed.state.ledger, 'itadori_yuji')).toBe(0)
  })

  it('바꾼 뒤 같은 콘텐츠는 이전 캐릭터 세션을 이어 하지 않는다', () => {
    const started = startSession(onboardedFixture(), { contentType: 'SCRIPT', contentId: 'q1' }, NOW, 's1')
    const changed = changeLearningTarget(started.state, 'jujutsu_kaisen', 'itadori_yuji')
    expect(unfinishedSession(changed.state, { contentType: 'SCRIPT', contentId: 'q1' })).toBeUndefined()
    const back = changeLearningTarget(changed.state, 'jujutsu_kaisen', 'gojo_satoru')
    expect(unfinishedSession(back.state, { contentType: 'SCRIPT', contentId: 'q1' })?.id).toBe('s1')
  })
})
