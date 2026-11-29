// 레벨·배경 시험. 기준: 명세 05.2, QA Q16~Q18.
import { describe, expect, it } from 'vitest'
import { grantAffinity, totalAffinity } from './affinity'
import { onboardedFixture } from './fixtures'
import { backgroundOf, latestUnlocked, levelOf, levelProgress, levelThreshold, nextBackgroundUnlock, unlockedBackgrounds } from './level'

const NOW = Date.parse('2026-11-25T03:00:00Z')

describe('레벨', () => {
  it('누적 기준 이하의 최대 레벨', () => {
    expect(levelOf(0)).toBe(0)
    expect(levelOf(299)).toBe(1)
    expect(levelOf(300)).toBe(2)
    expect(levelOf(800)).toBe(3)
    expect(levelOf(3800)).toBe(5)
    expect(levelOf(71800)).toBe(10)
    expect(levelOf(999999)).toBe(10)
  })

  it('게이지 = 누적 / 다음 기준, MAX는 1', () => {
    expect(levelProgress(3800)).toEqual({ level: 5, nextThreshold: 6800, ratio: 3800 / 6800 })
    expect(levelProgress(71800)).toEqual({ level: 10, nextThreshold: null, ratio: 1 })
  })

  it('배경: 0 신사 · 3 카페 · 5 레스토랑 · 10 연회장', () => {
    expect(backgroundOf(2)).toBe('shrine')
    expect(backgroundOf(3)).toBe('cafe')
    expect(backgroundOf(9)).toBe('restaurant')
    expect(backgroundOf(10)).toBe('banquet')
  })

  it('레벨 누적 기준(02-3 누적 호감도 300° 달성)', () => {
    expect(levelThreshold(2)).toBe(300)
    expect(levelThreshold(10)).toBe(71800)
  })

  it('다음 새 배경 레벨: Lv.2 → 3 카페, Lv.3 → 5 레스토랑, Lv.10 → 없음', () => {
    expect(nextBackgroundUnlock(2)).toEqual({ minLevel: 3, background: 'cafe' })
    expect(nextBackgroundUnlock(3)).toEqual({ minLevel: 5, background: 'restaurant' })
    expect(nextBackgroundUnlock(9)).toEqual({ minLevel: 10, background: 'banquet' })
    expect(nextBackgroundUnlock(10)).toBeNull()
  })
})

describe('해금 배경과 파일 없을 때 대체(02-4 예외)', () => {
  it('해금된 배경은 높은 레벨부터', () => {
    expect(unlockedBackgrounds(2)).toEqual(['shrine'])
    expect(unlockedBackgrounds(4)).toEqual(['cafe', 'shrine'])
    expect(unlockedBackgrounds(10)).toEqual(['banquet', 'restaurant', 'cafe', 'shrine'])
  })

  it('값이 있는 가장 높은 해금 배경을 고른다', () => {
    const all = { shrine: 's', cafe: 'c', restaurant: 'r', banquet: 'b' }
    expect(latestUnlocked(3, all)).toEqual({ background: 'cafe', value: 'c' })
    expect(latestUnlocked(10, all)).toEqual({ background: 'banquet', value: 'b' })
  })

  it('지금 배경 파일이 없으면 이전 해금 배경', () => {
    expect(latestUnlocked(3, { shrine: 's', cafe: null, restaurant: 'r', banquet: 'b' })).toEqual({ background: 'shrine', value: 's' })
    expect(latestUnlocked(10, { shrine: 's', cafe: 'c', restaurant: null, banquet: null })).toEqual({ background: 'cafe', value: 'c' })
  })

  it('해금 전 배경은 파일이 있어도 쓰지 않고, 모두 없으면 null', () => {
    expect(latestUnlocked(2, { shrine: null, cafe: 'c', restaurant: 'r', banquet: 'b' })).toBeNull()
  })
})

describe('7막 준비 상태 A~C에서 학습 하나(+10°)', () => {
  function prepared(amount: number) {
    const granted = grantAffinity(onboardedFixture(), { key: 'p', kind: 'PREPARED', characterId: 'gojo_satoru', amount }, NOW).state
    return { ...granted, levelUp: { kind: 'none' as const } }
  }
  function studyOnce(amount: number) {
    return grantAffinity(prepared(amount), { key: 'study', kind: 'SCRIPT', characterId: 'gojo_satoru', amount: 10 }, NOW).state
  }

  it('A 790° → 800° Lv.3 카페, 02-3 대기', () => {
    expect(backgroundOf(levelOf(790))).toBe('shrine')
    const state = studyOnce(790)
    expect(levelOf(totalAffinity(state.ledger, 'gojo_satoru'))).toBe(3)
    expect(state.levelUp).toEqual({ kind: 'pending', characterId: 'gojo_satoru', fromLevel: 2, level: 3 })
  })

  it('B 3,790° Lv.4 카페 → 3,800° Lv.5 레스토랑', () => {
    expect(levelProgress(3790)).toEqual({ level: 4, nextThreshold: 3800, ratio: 3790 / 3800 })
    const state = studyOnce(3790)
    expect(backgroundOf(levelOf(totalAffinity(state.ledger, 'gojo_satoru')))).toBe('restaurant')
    expect(state.levelUp).toEqual({ kind: 'pending', characterId: 'gojo_satoru', fromLevel: 4, level: 5 })
  })

  it('C 71,790° Lv.9 → 71,800° Lv.10 연회장 MAX', () => {
    expect(levelProgress(71790).level).toBe(9)
    const state = studyOnce(71790)
    expect(levelProgress(totalAffinity(state.ledger, 'gojo_satoru'))).toEqual({ level: 10, nextThreshold: null, ratio: 1 })
    expect(state.levelUp).toEqual({ kind: 'pending', characterId: 'gojo_satoru', fromLevel: 9, level: 10 })
  })

  it('Lv.10 뒤에도 호감도는 쌓이고 레벨은 10 상한, 레벨업 없음', () => {
    const top = studyOnce(71800)
    expect(totalAffinity(top.ledger, 'gojo_satoru')).toBe(71810)
    expect(levelOf(71810)).toBe(10)
    expect(top.levelUp).toEqual({ kind: 'none' })
  })
})
