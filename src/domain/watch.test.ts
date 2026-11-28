// 영상 시청 구간 시험(설정 videoCompletionRule). 기준: 명세 D03(누적 고유 재생 구간 90% 이상, 건너뛰기만으로 불가), design/plan.md 3절(기본 'onExit').
import { describe, expect, it } from 'vitest'
import { isVideoComplete, recordPlayback, watchedFraction, type WatchedRange } from './watch'

function play(ranges: WatchedRange[], fromSec: number, toSec: number): WatchedRange[] {
  let next = ranges
  for (let at = fromSec; at < toSec; at += 0.25) {
    next = recordPlayback(next, at, Math.min(at + 0.25, toSec))
  }
  return next
}

describe('시청 구간', () => {
  it('이어서 재생한 구간은 하나로 합친다', () => {
    expect(play([], 0, 10)).toEqual([{ startSec: 0, endSec: 10 }])
  })

  it('건너뛰기(큰 이동)는 시청으로 치지 않는다', () => {
    const ranges = recordPlayback(play([], 0, 5), 5, 60)
    expect(ranges).toEqual([{ startSec: 0, endSec: 5 }])
  })

  it('같은 구간을 다시 봐도 한 번만 센다', () => {
    const twice = play(play([], 0, 10), 5, 10)
    expect(watchedFraction(twice, 0, 20)).toBe(0.5)
  })

  it('범위 밖 재생은 세지 않는다', () => {
    expect(watchedFraction(play([], 0, 30), 10, 20)).toBe(1)
  })
})

describe('영상 완료 판정', () => {
  it("'onExit'는 시청량과 무관하게 나가면 완료", () => {
    expect(isVideoComplete('onExit', [], 0, 100)).toBe(true)
  })

  it("'watch90'은 고유 시청 90% 이상만 완료", () => {
    expect(isVideoComplete('watch90', play([], 0, 89), 0, 100)).toBe(false)
    expect(isVideoComplete('watch90', play([], 0, 90), 0, 100)).toBe(true)
  })

  it("'watch90'은 끝으로 건너뛰기만 해서는 완료가 아니다", () => {
    const skipped = recordPlayback(play([], 0, 2), 2, 99)
    expect(isVideoComplete('watch90', play(skipped, 99, 100), 0, 100)).toBe(false)
  })
})
