// 주간 랭킹 계산 시험. 기준: 명세 07.1(분리 합산), 05.1(순위 보상), D08, D12.
import { describe, expect, it } from 'vitest'
import { grantAffinity } from './affinity'
import { onboardedFixture } from './fixtures'
import {
  characterTotals,
  contributionBreakdown,
  contributionDays,
  contributionRanking,
  myRankIn,
  rankCharacters,
  rankReward,
  type DummyParticipant,
} from './ranking'
import type { GrantKind, RootState } from './state'
import { kstWeekStartMs, WEEK_MS } from './time'

const WEEK = '2026-11-23'
const WEEK_START = kstWeekStartMs(WEEK)

const DUMMIES: DummyParticipant[] = [
  { id: 'd1', nickname: '하나', characterId: 'gojo_satoru', weeklyScore: 210 },
  { id: 'd2', nickname: '둘', characterId: 'gojo_satoru', weeklyScore: 140 },
  { id: 'd3', nickname: '셋', characterId: 'uzumaki_naruto', weeklyScore: 350 },
]

function grant(state: RootState, key: string, kind: GrantKind, amount: number, atMs: number): RootState {
  return grantAffinity(state, { key, kind, characterId: 'gojo_satoru', amount }, atMs).state
}

describe('랭킹', () => {
  it('더미는 주 중에 지난 시간 비율만큼, 주가 끝나면 마감 점수 — 내 점수는 따로 더한다', () => {
    const state = grant(onboardedFixture(), 'content:CLIP:gojo_satoru:c1', 'CLIP', 10, WEEK_START + 1000)
    expect(characterTotals(state, WEEK, WEEK_START, DUMMIES)).toEqual({ gojo_satoru: 10, uzumaki_naruto: 0 })
    expect(characterTotals(state, WEEK, WEEK_START + WEEK_MS / 2, DUMMIES)).toEqual({ gojo_satoru: 185, uzumaki_naruto: 175 })
    expect(characterTotals(state, WEEK, WEEK_START + WEEK_MS + 5000, DUMMIES)).toEqual({ gojo_satoru: 360, uzumaki_naruto: 350 })
  })

  it('캐릭터 동점은 안정 ID 순', () => {
    const ranked = rankCharacters({ uzumaki_naruto: 300, gojo_satoru: 300, geto_suguru: 500 })
    expect(ranked.map((entry) => entry.characterId)).toEqual(['geto_suguru', 'gojo_satoru', 'uzumaki_naruto'])
  })

  it('개인 순위: 점수 → 먼저 도달 → ID, 0점인 나도 목록에 있다', () => {
    const empty = contributionRanking(onboardedFixture(), 'gojo_satoru', WEEK, WEEK_START + WEEK_MS, DUMMIES)
    expect(empty.map((entry) => entry.score)).toEqual([210, 140, 0])
    expect(myRankIn(empty)).toBe(3)

    const tied = grant(onboardedFixture(), 'review:user-test:2026-11-24', 'REVIEW', 140, WEEK_START + 2000)
    const ranking = contributionRanking(tied, 'gojo_satoru', WEEK, WEEK_START + WEEK_MS, DUMMIES)
    expect(ranking.map((entry) => entry.id)).toEqual(['d1', 'user-test', 'd2'])
    expect(myRankIn(ranking)).toBe(2)
  })

  it('순위 보상은 1~3위 200·100·50, 0점이면 1위여도 없다', () => {
    expect([rankReward(1, 5), rankReward(2, 5), rankReward(3, 5), rankReward(4, 5)]).toEqual([200, 100, 50, 0])
    expect(rankReward(1, 0)).toBe(0)
  })

  it('기여 내역·요일은 그 주 유효 지급만(준비·순위 보상 제외)', () => {
    let state = grant(onboardedFixture(), 'content:SCRIPT:gojo_satoru:q1', 'SCRIPT', 10, WEEK_START + 1000)
    state = grant(state, 'mission:user-test:2026-11-23:clip_1', 'MISSION', 30, WEEK_START + 2000)
    state = grant(state, 'review:user-test:2026-11-25', 'REVIEW', 30, WEEK_START + 2 * 86400000)
    state = grant(state, 'chat:r1', 'CHAT', 5, WEEK_START + 2 * 86400000)
    state = grant(state, 'prepared:D', 'PREPARED', 1000, WEEK_START + 3000)
    state = grant(state, 'rank:2026-11-16:gojo_satoru:user-test', 'RANK_REWARD', 200, WEEK_START + 3000)
    expect(contributionBreakdown(state.ledger, 'gojo_satoru', WEEK)).toEqual({ learning: 10, mission: 30, review: 30, chat: 5 })
    expect([...contributionDays(state.ledger, 'gojo_satoru', WEEK)]).toEqual(['2026-11-23', '2026-11-25'])
  })
})
