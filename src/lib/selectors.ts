// 화면이 쓰는 파생 값 묶음. 계산은 domain 함수가 하고, 여기서는 저장 상태에서 꺼내 조합만 한다.
// 기준: architecture-decisions B11(파생 값은 저장하지 않음), 명세 05.1·05.3.

import { dailyAffinity, totalAffinity, weeklyAffinity } from '@/domain/affinity'
import { backgroundOf, levelProgress, type BackgroundId, type LevelProgress } from '@/domain/level'
import type { RootState } from '@/domain/state'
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
