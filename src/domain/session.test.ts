// 학습 시작·완료 시험. 기준: 명세 06.2, QA Q03·Q04·Q05·Q07·Q11, architecture-decisions B4.
import { describe, expect, it } from 'vitest'
import { onboardedFixture } from './fixtures'
import { completeSession, startSession } from './session'

const NOW = Date.parse('2026-11-25T03:00:00Z')

describe('학습 세션', () => {
  it('클립 시작은 토큰 1개를 쓴다', () => {
    const { state, result } = startSession(onboardedFixture(), { contentType: 'CLIP', contentId: 'c1' }, NOW, 's1')
    expect(result).toEqual({ kind: 'started', sessionId: 's1' })
    expect(state.wallet.dailyTokens).toBe(2)
  })

  it('같은 콘텐츠 미완료 세션은 추가 차감 없이 이어 한다', () => {
    const first = startSession(onboardedFixture(), { contentType: 'CLIP', contentId: 'c1' }, NOW, 's1')
    const second = startSession(first.state, { contentType: 'CLIP', contentId: 'c1' }, NOW, 's2')
    expect(second.result).toEqual({ kind: 'resumed', sessionId: 's1' })
    expect(second.state.wallet.dailyTokens).toBe(2)
  })

  it('토큰이 없으면 부족 결과, 잔액 유지', () => {
    const fixture = onboardedFixture()
    const empty = { ...fixture, wallet: { ...fixture.wallet, dailyTokens: 0, monthlyTokens: 0 } }
    const { state, result } = startSession(empty, { contentType: 'SCRIPT', contentId: 'q1' }, NOW, 's1')
    expect(result).toEqual({ kind: 'insufficientTokens', owned: 0, required: 1 })
    expect(state.wallet.dailyTokens).toBe(0)
  })

  it('무료 토큰을 먼저 쓰고 월 추가 토큰을 쓴다', () => {
    const fixture = onboardedFixture()
    const mixed = { ...fixture, wallet: { ...fixture.wallet, dailyTokens: 1, monthlyTokens: 100 } }
    const first = startSession(mixed, { contentType: 'CLIP', contentId: 'c1' }, NOW, 's1')
    const second = startSession(first.state, { contentType: 'CLIP', contentId: 'c2' }, NOW, 's2')
    expect(second.state.wallet.dailyTokens).toBe(0)
    expect(second.state.wallet.monthlyTokens).toBe(99)
  })

  it('FREE 전체 영상은 최초 1회만', () => {
    const first = startSession(onboardedFixture(), { contentType: 'FULL', contentId: 'e1' }, NOW, 's1')
    const done = completeSession(first.state, 's1', NOW).state
    const second = startSession(done, { contentType: 'FULL', contentId: 'e1' }, NOW, 's2')
    expect(first.result.kind).toBe('started')
    expect(second.result).toEqual({ kind: 'fullLimit' })
  })

  it('완료 보상은 최초 1회, 재완료는 0', () => {
    const started = startSession(onboardedFixture(), { contentType: 'CLIP', contentId: 'c1' }, NOW, 's1').state
    const first = completeSession(started, 's1', NOW)
    const again = completeSession(first.state, 's1', NOW)
    expect(first.result).toEqual({ kind: 'completed', grant: { kind: 'granted', amount: 10 } })
    expect(again.result).toEqual({ kind: 'completed', grant: { kind: 'duplicate', amount: 0 } })
  })
})
