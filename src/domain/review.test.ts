// 오늘의 복습 시험. 기준: 명세 03.4 04-2~04-6, 05.1(유일 키 userId + KST date), 05.3, D05·D06, QA Q13·Q14.
import { describe, expect, it } from 'vitest'
import { totalAffinity } from './affinity'
import { onboardedFixture } from './fixtures'
import { completeReviewItem, openReviewRun, restartReviewRun, reviewItemKey, reviewTargetCount, todayReviewRun } from './review'
import { toggleSaved } from './saved'
import type { RootState, SavedItem } from './state'

const NOW = Date.parse('2026-11-25T03:00:00Z')
const LATER_SAME_DAY = Date.parse('2026-11-25T14:00:00Z')
const NEXT_DAY = Date.parse('2026-11-26T03:00:00Z')

// 무작위 대신 순서를 그대로 두는 난수(Fisher-Yates에서 j = i).
function keepOrder(): number {
  return 0.999999
}

function savedWords(count: number): SavedItem[] {
  const items: SavedItem[] = []
  for (let index = 0; index < count; index += 1) {
    items.push({ type: 'word', itemId: `w${index}`, animeId: 'jujutsu_kaisen', episodeId: 'ep1', savedAt: '2026-11-25T00:00:00.000Z' })
  }
  return items
}

function withSaved(count: number): RootState {
  return { ...onboardedFixture(), saved: savedWords(count) }
}

function opened(count: number): RootState {
  const base = withSaved(count)
  return openReviewRun(base, base.saved, NOW, keepOrder)
}

function completeAll(state: RootState, nowMs: number) {
  const run = todayReviewRun(state, nowMs)
  if (run === null) {
    throw new Error('오늘 복습이 없다')
  }
  let next = state
  let last: ReturnType<typeof completeReviewItem> = { state, result: { kind: 'ignored' } }
  for (const item of run.items) {
    last = completeReviewItem(next, reviewItemKey(item), nowMs)
    next = last.state
  }
  return last
}

describe('오늘의 복습 대상(D05)', () => {
  it('저장 12개면 대상은 10개로 고정한다', () => {
    const state = opened(12)
    expect(todayReviewRun(state, NOW)?.items).toHaveLength(10)
    expect(reviewTargetCount(state, NOW)).toBe(10)
  })

  it('저장 3개면 3개 전부', () => {
    const state = opened(3)
    expect(todayReviewRun(state, NOW)?.items.map(reviewItemKey)).toEqual(['word:w0', 'word:w1', 'word:w2'])
  })

  it('저장 0개면 대상을 만들지 않는다(Q13)', () => {
    const state = openReviewRun(onboardedFixture(), [], NOW, keepOrder)
    expect(state.reviewRun).toBeNull()
    expect(reviewTargetCount(state, NOW)).toBe(0)
  })

  it('들어오기 전 대상 수는 저장 수(최대 10)', () => {
    expect(reviewTargetCount(withSaved(4), NOW)).toBe(4)
    expect(reviewTargetCount(withSaved(14), NOW)).toBe(10)
  })

  it('같은 날 다시 들어오면 처음 고정한 대상과 진행을 그대로 쓴다', () => {
    const progressed = completeReviewItem(opened(3), 'word:w0', NOW).state
    const more = toggleSaved(progressed, { type: 'word', itemId: 'w9', animeId: 'jujutsu_kaisen', episodeId: 'ep1' }, NOW)
    const reopened = openReviewRun(more, more.saved, LATER_SAME_DAY, keepOrder)
    expect(todayReviewRun(reopened, LATER_SAME_DAY)?.items).toHaveLength(3)
    expect(todayReviewRun(reopened, LATER_SAME_DAY)?.completedKeys).toEqual(['word:w0'])
    expect(reviewTargetCount(reopened, LATER_SAME_DAY)).toBe(3)
  })

  it('다음 날 들어오면 새로 고정한다', () => {
    const progressed = completeReviewItem(opened(3), 'word:w0', NOW).state
    expect(todayReviewRun(progressed, NEXT_DAY)).toBeNull()
    const reopened = openReviewRun(progressed, progressed.saved, NEXT_DAY, keepOrder)
    expect(todayReviewRun(reopened, NEXT_DAY)?.completedKeys).toEqual([])
  })

  it('복습 중 저장을 해제해도 오늘 대상에는 남는다', () => {
    const removed = toggleSaved(opened(2), { type: 'word', itemId: 'w1', animeId: 'jujutsu_kaisen', episodeId: 'ep1' }, NOW)
    expect(removed.saved).toHaveLength(1)
    expect(todayReviewRun(removed, NOW)?.items).toHaveLength(2)
  })
})

describe('복습 완료 보상(Q14)', () => {
  it('목록 일부만 끝내면 보상이 없다', () => {
    const { state, result } = completeReviewItem(opened(2), 'word:w0', NOW)
    expect(result).toEqual({ kind: 'progress' })
    expect(totalAffinity(state.ledger, 'gojo_satoru')).toBe(0)
  })

  it('같은 항목을 두 번 끝내도 한 번으로 센다', () => {
    const once = completeReviewItem(opened(2), 'word:w0', NOW).state
    const { state, result } = completeReviewItem(once, 'word:w0', NOW)
    expect(result).toEqual({ kind: 'progress' })
    expect(todayReviewRun(state, NOW)?.completedKeys).toEqual(['word:w0'])
  })

  it('목록 전체를 끝내면 +30° +30°, 학습일 기록, 미션 달성', () => {
    const { state, result } = completeAll(opened(2), NOW)
    expect(result).toEqual({ kind: 'completed', reward: { review: 30, mission: 30 } })
    expect(totalAffinity(state.ledger, 'gojo_satoru')).toBe(60)
    expect(state.activityDays).toEqual(['2026-11-25'])
    expect(todayReviewRun(state, NOW)?.status).toBe('completed')
    expect(state.missions?.items.find((mission) => mission.id === 'review')?.progress).toBe(1)
  })

  it('같은 날 한 번 더 복습해 끝내면 0°', () => {
    const first = completeAll(opened(2), NOW).state
    const restarted = restartReviewRun(first, LATER_SAME_DAY)
    expect(todayReviewRun(restarted, LATER_SAME_DAY)?.status).toBe('inProgress')
    expect(todayReviewRun(restarted, LATER_SAME_DAY)?.completedKeys).toEqual([])
    const { state, result } = completeAll(restarted, LATER_SAME_DAY)
    expect(result).toEqual({ kind: 'completed', reward: { review: 0, mission: 0 } })
    expect(totalAffinity(state.ledger, 'gojo_satoru')).toBe(60)
  })

  it('끝난 목록에 항목 완료가 또 들어오면 무시한다', () => {
    const done = completeAll(opened(1), NOW).state
    const { state, result } = completeReviewItem(done, 'word:w0', NOW)
    expect(result).toEqual({ kind: 'ignored' })
    expect(state).toBe(done)
  })

  it('보상은 대상을 고정할 때의 캐릭터에 귀속(D06)', () => {
    const state = opened(1)
    const user = state.user
    if (user === null) {
      throw new Error('사용자 없음')
    }
    const switched = { ...state, user: { ...user, selectedCharacterId: 'itadori_yuji' } }
    const done = completeAll(switched, NOW).state
    expect(totalAffinity(done.ledger, 'gojo_satoru')).toBe(60)
    expect(totalAffinity(done.ledger, 'itadori_yuji')).toBe(0)
  })

  it('어제 고정한 목록은 오늘 완료로 치지 않는다', () => {
    const { state, result } = completeReviewItem(opened(1), 'word:w0', NEXT_DAY)
    expect(result).toEqual({ kind: 'ignored' })
    expect(totalAffinity(state.ledger, 'gojo_satoru')).toBe(0)
  })
})
