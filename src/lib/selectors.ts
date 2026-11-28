// 화면이 쓰는 파생 값 묶음. 계산은 domain 함수가 하고, 여기서는 저장 상태에서 꺼내 조합만 한다.
// 기준: architecture-decisions B11(파생 값은 저장하지 않음), 명세 05.1·05.3.

import { dailyAffinity, totalAffinity, weeklyAffinity } from '@/domain/affinity'
import { backgroundOf, levelProgress, type BackgroundId, type LevelProgress } from '@/domain/level'
import { createDailyMissions } from '@/domain/mission'
import { REVIEW_MAX_ITEMS } from '@/domain/review'
import type { DailyMissions, RootState } from '@/domain/state'
import { kstDateKey, kstWeekKey } from '@/domain/time'

export type CharacterStatus = {
  characterId: string
  affinity: number
  progress: LevelProgress
  background: BackgroundId
  today: number
  thisWeek: number
}

export function characterStatus(state: RootState, characterId: string, nowMs: number): CharacterStatus {
  const affinity = totalAffinity(state.ledger, characterId)
  const progress = levelProgress(affinity)
  return {
    characterId,
    affinity,
    progress,
    background: backgroundOf(progress.level),
    today: dailyAffinity(state.ledger, characterId, kstDateKey(nowMs)),
    thisWeek: weeklyAffinity(state.ledger, characterId, kstWeekKey(nowMs)),
  }
}

// TODO(5-4): 연속 학습일 계산(D10: 어제까지 이어졌으면 유지, 하루를 온전히 놓치면 0).
export function streakDays(state: RootState): number {
  return state.activityDays.length
}

// 02-2에 보일 오늘 미션. 저장된 목록이 아직 어제 것이면(자정 직후 동기화 전) 오늘 새 목록을 보인다.
export function todayMissions(state: RootState, nowMs: number): DailyMissions {
  const dateKey = kstDateKey(nowMs)
  if (state.missions !== null && state.missions.dateKey === dateKey) {
    return state.missions
  }
  return createDailyMissions(dateKey)
}

// 오늘의 복습 대상 수(D05: 저장 항목 최대 10개). 02-2 '오늘의 복습 N개'와 04-2 목록이 같은 규칙.
// TODO(5-4): 날짜 최초 진입 때 고정한 대상(ReviewRun) 수로 바꾼다.
export function todayReviewCount(state: RootState): number {
  return Math.min(state.saved.length, REVIEW_MAX_ITEMS)
}
