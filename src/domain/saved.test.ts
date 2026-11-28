// 저장함·메모장 시험. 기준: 명세 E07(같은 표현 토글, 하나만 저장), 03-3 메모장 영역.
import { describe, expect, it } from 'vitest'
import { onboardedFixture } from './fixtures'
import { MEMO_MAX, isSaved, toggleSaved, writeMemo } from './saved'

const NOW = Date.parse('2026-11-25T03:00:00Z')
const CUE = { type: 'dialogue' as const, itemId: 'cue1', animeId: 'jujutsu_kaisen', episodeId: 'e1' }

describe('저장', () => {
  it('같은 문장을 두 번 누르면 저장했다가 해제한다', () => {
    const once = toggleSaved(onboardedFixture(), CUE, NOW)
    const twice = toggleSaved(once, CUE, NOW)
    expect(isSaved(once, 'dialogue', 'cue1')).toBe(true)
    expect(once.saved).toHaveLength(1)
    expect(isSaved(twice, 'dialogue', 'cue1')).toBe(false)
  })
})

describe('메모장', () => {
  it('회차별로 덮어쓴다', () => {
    const first = writeMemo(onboardedFixture(), 'e1', '처음')
    const second = writeMemo(first, 'e1', '고침')
    expect(second.memos).toEqual({ e1: '고침' })
  })

  it('상한을 넘으면 자르고, 비우면 지운다', () => {
    const long = writeMemo(onboardedFixture(), 'e1', 'a'.repeat(MEMO_MAX + 10))
    expect(long.memos.e1).toHaveLength(MEMO_MAX)
    expect(writeMemo(long, 'e1', '  ').memos).toEqual({})
  })
})
