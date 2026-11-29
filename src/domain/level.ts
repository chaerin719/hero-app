// 레벨·게이지·배경 계산. 저장하지 않고 누적 호감도에서 매번 계산한다(B11).
// 기준: 명세 05.2 레벨 표, D09(가장 높은 해금 배경 자동 적용).

// 인덱스 = 레벨, 값 = 그 레벨의 누적 기준
const LEVEL_THRESHOLDS = [0, 100, 300, 800, 1800, 3800, 6800, 11800, 21800, 41800, 71800]

export const MAX_LEVEL = LEVEL_THRESHOLDS.length - 1

export type BackgroundId = 'shrine' | 'cafe' | 'restaurant' | 'banquet'

export type BackgroundUnlock = { minLevel: number; background: BackgroundId }

// 높은 레벨부터 검사한다.
const BACKGROUND_BY_MIN_LEVEL: BackgroundUnlock[] = [
  { minLevel: 10, background: 'banquet' },
  { minLevel: 5, background: 'restaurant' },
  { minLevel: 3, background: 'cafe' },
  { minLevel: 0, background: 'shrine' },
]

export type LevelProgress = {
  level: number
  nextThreshold: number | null
  ratio: number
}

export function levelOf(affinity: number): number {
  let level = 0
  for (let index = 0; index < LEVEL_THRESHOLDS.length; index += 1) {
    const threshold = LEVEL_THRESHOLDS[index]
    if (threshold !== undefined && affinity >= threshold) {
      level = index
    }
  }
  return level
}

// 게이지 = 누적 / 다음 레벨 누적 기준(명세 05.2 예: 3,800 / 6,800). MAX는 1.
export function levelProgress(affinity: number): LevelProgress {
  const level = levelOf(affinity)
  const nextThreshold = LEVEL_THRESHOLDS[level + 1]
  if (nextThreshold === undefined) {
    return { level, nextThreshold: null, ratio: 1 }
  }
  return { level, nextThreshold, ratio: affinity / nextThreshold }
}

export function backgroundOf(level: number): BackgroundId {
  for (const entry of BACKGROUND_BY_MIN_LEVEL) {
    if (level >= entry.minLevel) {
      return entry.background
    }
  }
  return 'shrine'
}

// 그 레벨에서 열린 배경, 높은 레벨부터(D09 가장 높은 해금 배경 우선).
export function unlockedBackgrounds(level: number): BackgroundId[] {
  const unlocked: BackgroundId[] = []
  for (const entry of BACKGROUND_BY_MIN_LEVEL) {
    if (level >= entry.minLevel) {
      unlocked.push(entry.background)
    }
  }
  return unlocked
}

export type UnlockedPick<T> = { background: BackgroundId; value: T }

// 열린 배경 중 값(배경 파일·대사)이 있는 가장 높은 것. 없으면 이전 해금 배경으로 내려간다(02-4 예외).
// 배경 그림과 홈 대사가 같은 규칙을 쓴다. 하나도 없으면 null.
export function latestUnlocked<T>(level: number, values: Record<BackgroundId, T | null>): UnlockedPick<T> | null {
  for (const background of unlockedBackgrounds(level)) {
    const value = values[background]
    if (value !== null) {
      return { background, value }
    }
  }
  return null
}

// 그 레벨이 되는 누적 기준(02-3 '누적 호감도 300° 달성').
export function levelThreshold(level: number): number {
  const threshold = LEVEL_THRESHOLDS[level]
  if (threshold === undefined) {
    throw new Error(`없는 레벨: ${level}`)
  }
  return threshold
}

// 지금 레벨보다 높은 첫 새 배경(02-3 'Lv.3에서 새 배경 해금'). 모두 열었으면 null.
export function nextBackgroundUnlock(level: number): BackgroundUnlock | null {
  let next: BackgroundUnlock | null = null
  for (const entry of BACKGROUND_BY_MIN_LEVEL) {
    if (entry.minLevel > level) {
      next = entry
    }
  }
  return next
}
