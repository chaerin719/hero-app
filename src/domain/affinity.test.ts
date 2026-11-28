// 호감도 원장 시험. 기준: 명세 05.1(유일 키), architecture-decisions B1·B3.
import { describe, expect, it } from 'vitest'
import { grantAffinity, totalAffinity } from './affinity'
import { onboardedFixture } from './fixtures'

const NOW = Date.parse('2026-11-25T03:00:00Z')

describe('호감도 지급', () => {
  it('같은 키는 두 번 지급하지 않는다', () => {
    const grant = { key: 'content:CLIP:gojo_satoru:c1', kind: 'CLIP' as const, characterId: 'gojo_satoru', amount: 10 }
    const first = grantAffinity(onboardedFixture(), grant, NOW)
    const second = grantAffinity(first.state, grant, NOW)
    expect(first.result).toEqual({ kind: 'granted', amount: 10 })
    expect(second.result).toEqual({ kind: 'duplicate', amount: 0 })
    expect(totalAffinity(second.state.ledger, 'gojo_satoru')).toBe(10)
  })

  it('레벨이 오르면 레벨업 대기 상태가 된다', () => {
    const prepared = { key: 'p', kind: 'PREPARED' as const, characterId: 'gojo_satoru', amount: 790 }
    const script = { key: 's', kind: 'SCRIPT' as const, characterId: 'gojo_satoru', amount: 10 }
    const state = grantAffinity(onboardedFixture(), prepared, NOW).state
    const next = grantAffinity({ ...state, levelUp: { kind: 'none' } }, script, NOW).state
    expect(next.levelUp).toEqual({ kind: 'pending', characterId: 'gojo_satoru', fromLevel: 2, level: 3 })
  })
})
