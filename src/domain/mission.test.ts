// 데일리 미션 시험. 기준: 명세 05.3, 05.1(유일 키 userId + KST date + missionId), D10, QA Q05·Q14·Q15·Q21.
import { describe, expect, it } from 'vitest'
import { grantAffinity, totalAffinity } from './affinity'
import { onboardedFixture } from './fixtures'
import { advanceMissions, ensureTodayMissions, missionRewardKey } from './mission'
import { syncPeriods } from './periods'
import { completeReview } from './review'
import { completeSession, startSession } from './session'
import type { RootState } from './state'

const NOW = Date.parse('2026-11-25T03:00:00Z')
const NEXT_DAY = Date.parse('2026-11-26T03:00:00Z')
const DATE = '2026-11-25'
const DUMMY = { gojo_satoru: 500 }

function learn(state: RootState, contentType: 'CLIP' | 'SCRIPT', contentId: string, sessionId: string, nowMs: number) {
  const started = startSession(state, { contentType, contentId }, nowMs, sessionId).state
  return completeSession(started, sessionId, nowMs)
}

function progressOf(state: RootState, missionId: string): number | undefined {
  return state.missions?.items.find((mission) => mission.id === missionId)?.progress
}

describe('데일리 미션 목록', () => {
  it('오늘 목록은 발표용 고정 3개(클립 1 · 명대사 2 · 복습), 진행도 0', () => {
    const state = ensureTodayMissions(onboardedFixture(), DATE)
    expect(state.missions).toEqual({
      dateKey: DATE,
      items: [
        { id: 'clip_1', event: 'CLIP', target: 1, progress: 0 },
        { id: 'script_2', event: 'SCRIPT', target: 2, progress: 0 },
        { id: 'review', event: 'REVIEW', target: 1, progress: 0 },
      ],
    })
  })

  it('같은 날 다시 동기화하면 같은 목록·진행도 유지(Q15)', () => {
    const synced = syncPeriods(onboardedFixture(), NOW, DUMMY)
    const done = learn(synced, 'CLIP', 'c1', 's1', NOW).state
    const again = syncPeriods(done, NOW + 1000, DUMMY)
    expect(again).toBe(done)
    expect(progressOf(again, 'clip_1')).toBe(1)
  })

  it('자정이 지나면 새 목록, 진행도 0(Q21)', () => {
    const synced = syncPeriods(onboardedFixture(), NOW, DUMMY)
    const done = learn(synced, 'CLIP', 'c1', 's1', NOW).state
    const nextDay = syncPeriods(done, NEXT_DAY, DUMMY)
    expect(nextDay.missions?.dateKey).toBe('2026-11-26')
    expect(progressOf(nextDay, 'clip_1')).toBe(0)
  })
})

describe('미션 진행과 지급', () => {
  it('클립 최초 완료: 기본 +10°와 미션 +30°가 따로 한 번씩(Q05)', () => {
    const { state, result } = learn(onboardedFixture(), 'CLIP', 'c1', 's1', NOW)
    expect(result).toEqual({
      kind: 'completed',
      grant: { kind: 'granted', amount: 10 },
      missions: [{ missionId: 'clip_1', amount: 30 }],
    })
    expect(totalAffinity(state.ledger, 'gojo_satoru')).toBe(40)
    expect(state.ledger.at(-1)?.key).toBe(missionRewardKey('user-test', DATE, 'clip_1'))
    expect(state.ledger.at(-1)?.kind).toBe('MISSION')
  })

  it('같은 세션 완료 재요청은 진행도·지급 없음(Q05)', () => {
    const first = learn(onboardedFixture(), 'CLIP', 'c1', 's1', NOW)
    const again = completeSession(first.state, 's1', NOW)
    expect(again.result).toEqual({ kind: 'completed', grant: { kind: 'duplicate', amount: 0 }, missions: [] })
    expect(totalAffinity(again.state.ledger, 'gojo_satoru')).toBe(40)
  })

  it('명대사 2개: 1개째는 진행만, 2개째에 +30°, 3개째는 상한', () => {
    const one = learn(onboardedFixture(), 'SCRIPT', 'q1', 's1', NOW)
    const two = learn(one.state, 'SCRIPT', 'q2', 's2', NOW)
    const three = learn({ ...two.state, wallet: { ...two.state.wallet, dailyTokens: 3 } }, 'SCRIPT', 'q3', 's3', NOW)
    expect(one.result.kind === 'completed' && one.result.missions).toEqual([])
    expect(progressOf(one.state, 'script_2')).toBe(1)
    expect(two.result.kind === 'completed' && two.result.missions).toEqual([{ missionId: 'script_2', amount: 30 }])
    expect(three.result.kind === 'completed' && three.result.missions).toEqual([])
    expect(progressOf(three.state, 'script_2')).toBe(2)
  })

  it('다음 날에는 같은 미션을 다시 달성할 수 있다', () => {
    const today = learn(onboardedFixture(), 'CLIP', 'c1', 's1', NOW).state
    const synced = syncPeriods({ ...today, periods: { dateKey: DATE, weekKey: '2026-11-23' } }, NEXT_DAY, DUMMY)
    const tomorrow = learn(synced, 'CLIP', 'c2', 's2', NEXT_DAY)
    expect(tomorrow.result.kind === 'completed' && tomorrow.result.missions).toEqual([{ missionId: 'clip_1', amount: 30 }])
  })

  it('맞는 미션이 없는 이벤트는 진행 없음', () => {
    const { state, result } = advanceMissions(onboardedFixture(), 'FULL', 'gojo_satoru', NOW)
    expect(result).toEqual([])
    expect(state.missions?.items.every((mission) => mission.progress === 0)).toBe(true)
  })

  it('미션 보상은 달성 이벤트의 캐릭터에 귀속(D10)', () => {
    const { state } = advanceMissions(onboardedFixture(), 'CLIP', 'itadori_yuji', NOW)
    expect(totalAffinity(state.ledger, 'itadori_yuji')).toBe(30)
    expect(totalAffinity(state.ledger, 'gojo_satoru')).toBe(0)
  })

  it('복습 최초 완료 +30° +30°, 재완료 0° 0°(Q14)', () => {
    const first = completeReview(onboardedFixture(), NOW)
    const again = completeReview(first.state, NOW)
    expect(first.result).toEqual({ review: 30, mission: 30 })
    expect(progressOf(first.state, 'review')).toBe(1)
    expect(again.result).toEqual({ review: 0, mission: 0 })
    expect(totalAffinity(again.state.ledger, 'gojo_satoru')).toBe(60)
  })
})

describe('미션 지급과 레벨업', () => {
  it('미션 보상으로 레벨이 오르면 레벨업 대기(출발 레벨 기록)', () => {
    const base = grantAffinity(onboardedFixture(), { key: 'p', kind: 'PREPARED', characterId: 'gojo_satoru', amount: 270 }, NOW).state
    const { state } = learn({ ...base, levelUp: { kind: 'none' } }, 'CLIP', 'c1', 's1', NOW)
    expect(totalAffinity(state.ledger, 'gojo_satoru')).toBe(310)
    expect(state.levelUp).toEqual({ kind: 'pending', characterId: 'gojo_satoru', fromLevel: 1, level: 2 })
  })

  it('팝업 확인 전에 다시 오르면 최종 레벨 하나, 출발 레벨은 처음 것(E11)', () => {
    const base = grantAffinity(onboardedFixture(), { key: 'p', kind: 'PREPARED', characterId: 'gojo_satoru', amount: 790 }, NOW).state
    expect(base.levelUp).toEqual({ kind: 'pending', characterId: 'gojo_satoru', fromLevel: 0, level: 2 })
    const { state } = learn(base, 'CLIP', 'c1', 's1', NOW)
    expect(totalAffinity(state.ledger, 'gojo_satoru')).toBe(830)
    expect(state.levelUp).toEqual({ kind: 'pending', characterId: 'gojo_satoru', fromLevel: 0, level: 3 })
  })
})
