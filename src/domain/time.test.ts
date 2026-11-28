// KST 날짜·주차 키 시험. 기준: 명세 07.1(주차 = 월요일 날짜, 현지 PC 시간대 무관).
import { describe, expect, it } from 'vitest'
import { kstDateKey, kstSundayAtMs, kstWeekKey, nextKstWeekStartMs } from './time'

describe('KST 키', () => {
  it('UTC 15:00은 KST 다음 날 00:00이다', () => {
    const ms = Date.parse('2026-11-29T15:00:00Z')
    expect(kstDateKey(ms)).toBe('2026-11-30')
  })

  it('주차 키는 그 주 월요일 날짜다', () => {
    const sundayNight = Date.parse('2026-11-29T14:59:59Z')
    expect(kstWeekKey(sundayNight)).toBe('2026-11-23')
    const mondayMidnight = Date.parse('2026-11-29T15:00:00Z')
    expect(kstWeekKey(mondayMidnight)).toBe('2026-11-30')
  })

  it('다음 주 시작은 KST 월요일 00:00이다', () => {
    const wednesday = Date.parse('2026-11-25T03:00:00Z')
    expect(nextKstWeekStartMs(wednesday)).toBe(Date.parse('2026-11-29T15:00:00Z'))
  })

  it('이번 주 일요일 23:58 KST', () => {
    const wednesday = Date.parse('2026-11-25T03:00:00Z')
    expect(kstSundayAtMs(wednesday, 23, 58)).toBe(Date.parse('2026-11-29T14:58:00Z'))
  })
})
