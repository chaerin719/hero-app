// 학습일 기록과 연속 학습일 계산.
// 기준: 명세 05.3(정식 학습 완료 = 학습·복습 완료, 같은 날 여러 번은 +1, 어제면 +1, 그 이전이면 1부터), D10(자정 직후엔 어제까지, 하루를 놓치면 0), QA Q20.
// 명세와 다른 곳: streak 값을 저장하지 않고 학습일 집합에서 계산한다(architecture-decisions B11).

import type { RootState } from './state'
import { kstDateKey, shiftDateKey } from './time'

// 오늘을 학습일로 기록한다. 저장·채팅만으로는 부르지 않는다(05.3).
export function recordActivityDay(state: RootState, nowMs: number): RootState {
  const dateKey = kstDateKey(nowMs)
  if (state.activityDays.includes(dateKey)) {
    return state
  }
  return { ...state, activityDays: [...state.activityDays, dateKey] }
}

// 오늘 학습했으면 오늘부터, 아직이면 어제부터 거꾸로 이어진 날 수. 어제도 없으면 0(D10).
export function streakDays(activityDays: string[], nowMs: number): number {
  const days = new Set(activityDays)
  const today = kstDateKey(nowMs)
  let cursor = today
  if (!days.has(today)) {
    cursor = shiftDateKey(today, -1)
  }
  let count = 0
  while (days.has(cursor)) {
    count += 1
    cursor = shiftDateKey(cursor, -1)
  }
  return count
}
