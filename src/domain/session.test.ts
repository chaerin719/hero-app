// 학습 시작·완료 시험. 기준: 명세 06.2, QA Q03·Q04·Q05·Q07·Q11, architecture-decisions B4.
import { describe, expect, it } from 'vitest'
import { onboardedFixture } from './fixtures'
import { totalAffinity } from './affinity'
import { completeSession, ownedTokens, startSession } from './session'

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

// 2막 명대사 흐름(03-5 → 03-8 → 03-6 → 03-10). 기준: 명세 06.2, 05.1(유일 키), D03(재학습은 새 이용권·최초 보상 반복 금지), D06.
describe('명대사 학습', () => {
  it('시작하면 토큰이 3개에서 2개가 된다', () => {
    const { state, result } = startSession(onboardedFixture(), { contentType: 'SCRIPT', contentId: 'q1' }, NOW, 's1')
    expect(result).toEqual({ kind: 'started', sessionId: 's1' })
    expect(ownedTokens(onboardedFixture().wallet)).toBe(3)
    expect(ownedTokens(state.wallet)).toBe(2)
  })

  it('완료하면 선택 캐릭터에 +10°를 명대사 유일 키로 지급한다', () => {
    const started = startSession(onboardedFixture(), { contentType: 'SCRIPT', contentId: 'q1' }, NOW, 's1').state
    const { state, result } = completeSession(started, 's1', NOW)
    expect(result).toEqual({ kind: 'completed', grant: { kind: 'granted', amount: 10 } })
    expect(totalAffinity(state.ledger, 'gojo_satoru')).toBe(10)
    expect(state.ledger.map((grant) => grant.key)).toEqual(['content:SCRIPT:gojo_satoru:q1'])
  })

  it('완료하면 오늘을 학습일로 기록한다', () => {
    const started = startSession(onboardedFixture(), { contentType: 'SCRIPT', contentId: 'q1' }, NOW, 's1').state
    const { state } = completeSession(started, 's1', NOW)
    expect(state.activityDays).toEqual(['2026-11-25'])
  })

  it('완료 전에는 보상이 없다(중도 이탈)', () => {
    const { state } = startSession(onboardedFixture(), { contentType: 'SCRIPT', contentId: 'q1' }, NOW, 's1')
    expect(state.ledger).toEqual([])
    expect(state.sessions[0]?.status).toBe('started')
  })

  it('완료한 명대사를 다시 시작하면 토큰을 새로 쓰고, 다시 완료해도 0°', () => {
    const first = startSession(onboardedFixture(), { contentType: 'SCRIPT', contentId: 'q1' }, NOW, 's1').state
    const done = completeSession(first, 's1', NOW).state
    const again = startSession(done, { contentType: 'SCRIPT', contentId: 'q1' }, NOW, 's2')
    const redone = completeSession(again.state, 's2', NOW)
    expect(again.result).toEqual({ kind: 'started', sessionId: 's2' })
    expect(ownedTokens(again.state.wallet)).toBe(1)
    expect(redone.result).toEqual({ kind: 'completed', grant: { kind: 'duplicate', amount: 0 } })
    expect(totalAffinity(redone.state.ledger, 'gojo_satoru')).toBe(10)
  })

  it('다른 명대사는 각각 +10°', () => {
    const one = startSession(onboardedFixture(), { contentType: 'SCRIPT', contentId: 'q1' }, NOW, 's1').state
    const two = startSession(completeSession(one, 's1', NOW).state, { contentType: 'SCRIPT', contentId: 'q2' }, NOW, 's2').state
    const { state } = completeSession(two, 's2', NOW)
    expect(totalAffinity(state.ledger, 'gojo_satoru')).toBe(20)
    expect(ownedTokens(state.wallet)).toBe(1)
  })

  it('같은 명대사의 클립·영상 보상 키와 겹치지 않는다', () => {
    const script = startSession(onboardedFixture(), { contentType: 'SCRIPT', contentId: 'x' }, NOW, 's1').state
    const scriptDone = completeSession(script, 's1', NOW).state
    const clip = startSession(scriptDone, { contentType: 'CLIP', contentId: 'x' }, NOW, 's2').state
    const { result } = completeSession(clip, 's2', NOW)
    expect(result).toEqual({ kind: 'completed', grant: { kind: 'granted', amount: 10 } })
  })

  it('보상은 시작할 때의 캐릭터에 귀속된다', () => {
    const started = startSession(onboardedFixture(), { contentType: 'SCRIPT', contentId: 'q1' }, NOW, 's1').state
    const user = started.user
    if (user === null) {
      throw new Error('fixture user')
    }
    const switched = { ...started, user: { ...user, selectedCharacterId: 'geto_suguru' } }
    const { state } = completeSession(switched, 's1', NOW)
    expect(totalAffinity(state.ledger, 'gojo_satoru')).toBe(10)
    expect(totalAffinity(state.ledger, 'geto_suguru')).toBe(0)
  })

  it('토큰이 0이면 시작하지 않고 세션도 만들지 않는다', () => {
    const fixture = onboardedFixture()
    const empty = { ...fixture, wallet: { ...fixture.wallet, dailyTokens: 0, monthlyTokens: 0 } }
    const { state, result } = startSession(empty, { contentType: 'SCRIPT', contentId: 'q1' }, NOW, 's1')
    expect(result.kind).toBe('insufficientTokens')
    expect(state.sessions).toEqual([])
  })
})
