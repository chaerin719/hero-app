// 연속 학습 시험. 기준: 명세 05.3, D10, QA Q20.
import { describe, expect, it } from 'vitest'
import { onboardedFixture } from './fixtures'
import { recordActivityDay, streakDays } from './streak'

const DAY1 = Date.parse('2026-11-25T03:00:00Z')
const DAY1_LATER = Date.parse('2026-11-25T13:00:00Z')
const DAY2 = Date.parse('2026-11-26T03:00:00Z')
const DAY3_JUST_AFTER_MIDNIGHT = Date.parse('2026-11-26T15:01:00Z')
const DAY4 = Date.parse('2026-11-28T03:00:00Z')

describe('연속 학습(Q20)', () => {
  it('같은 날 여러 번 학습해도 1일', () => {
    const once = recordActivityDay(onboardedFixture(), DAY1)
    const twice = recordActivityDay(once, DAY1_LATER)
    expect(twice.activityDays).toEqual(['2026-11-25'])
    expect(streakDays(twice.activityDays, DAY1_LATER)).toBe(1)
  })

  it('다음 날 학습하면 +1', () => {
    const state = recordActivityDay(recordActivityDay(onboardedFixture(), DAY1), DAY2)
    expect(streakDays(state.activityDays, DAY2)).toBe(2)
  })

  it('자정 직후 아직 학습하지 않았으면 어제까지의 연속을 보인다', () => {
    const state = recordActivityDay(recordActivityDay(onboardedFixture(), DAY1), DAY2)
    expect(streakDays(state.activityDays, DAY3_JUST_AFTER_MIDNIGHT)).toBe(2)
  })

  it('하루를 온전히 놓치면 0, 다시 학습하면 1부터', () => {
    const state = recordActivityDay(recordActivityDay(onboardedFixture(), DAY1), DAY2)
    expect(streakDays(state.activityDays, DAY4)).toBe(0)
    const resumed = recordActivityDay(state, DAY4)
    expect(streakDays(resumed.activityDays, DAY4)).toBe(1)
  })

  it('학습 기록이 없으면 0', () => {
    expect(streakDays([], DAY1)).toBe(0)
  })
})
