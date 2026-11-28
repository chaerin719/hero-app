// 레벨·배경 시험. 기준: 명세 05.2, QA Q16~Q18.
import { describe, expect, it } from 'vitest'
import { backgroundOf, levelOf, levelProgress } from './level'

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
})
