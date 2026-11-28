// 영상 시청 구간 누적과 완료 판정. 화면은 재생 위치가 바뀔 때마다 recordPlayback을 부르고, 나갈 때 isVideoComplete로 묻는다.
// 기준: 명세 D03(누적 고유 재생 구간 90% 이상, 건너뛰기만으로 불가), design/plan.md 3절(기본 'onExit' = 나가면 완료).

// 'onExit': 영상 화면에서 나가면 완료. 'watch90': 고유 재생 구간 90% 이상(D03 원안).
export type VideoCompletionRule = 'onExit' | 'watch90'

export type WatchedRange = {
  startSec: number
  endSec: number
}

// 재생 위치가 이만큼보다 크게 바뀌면 재생이 아니라 건너뛰기(구간 이동)로 본다. timeupdate는 약 0.25초마다 온다.
const MAX_PLAYBACK_STEP_SEC = 1.5

const WATCH_RATIO = 0.9

// 직전 위치 → 지금 위치가 정상 재생이면 그 구간을 더하고 겹치는 구간을 합친다.
export function recordPlayback(ranges: WatchedRange[], previousSec: number, currentSec: number): WatchedRange[] {
  const step = currentSec - previousSec
  if (step <= 0 || step > MAX_PLAYBACK_STEP_SEC) {
    return ranges
  }
  const added: WatchedRange = { startSec: previousSec, endSec: currentSec }
  const sorted = [...ranges, added].sort((a, b) => a.startSec - b.startSec)
  const merged: WatchedRange[] = []
  for (const range of sorted) {
    const last = merged[merged.length - 1]
    if (last !== undefined && range.startSec <= last.endSec) {
      merged[merged.length - 1] = { startSec: last.startSec, endSec: Math.max(last.endSec, range.endSec) }
      continue
    }
    merged.push(range)
  }
  return merged
}

// 학습 범위(클립 구간 또는 회차 전체) 중 본 비율. 0~1.
export function watchedFraction(ranges: WatchedRange[], startSec: number, endSec: number): number {
  const length = endSec - startSec
  if (length <= 0) {
    return 0
  }
  let watched = 0
  for (const range of ranges) {
    const from = Math.max(range.startSec, startSec)
    const to = Math.min(range.endSec, endSec)
    if (to > from) {
      watched += to - from
    }
  }
  return Math.min(1, watched / length)
}

export function isVideoComplete(rule: VideoCompletionRule, ranges: WatchedRange[], startSec: number, endSec: number): boolean {
  if (rule === 'onExit') {
    return true
  }
  return watchedFraction(ranges, startSec, endSec) >= WATCH_RATIO
}
