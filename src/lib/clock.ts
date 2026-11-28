// 앱의 현재 시각은 이 파일의 clock.now() 한 곳에서만 얻는다. 실제 시각(Date.now)도 여기서만 읽는다.
// 기준: architecture-decisions C1(시계 주입), D3(준비 상태 D의 멈춘 시계).
// 시계 설정은 저장 상태(RootState.clock)에 있어, 저장소가 설정을 읽는 함수를 넘겨 만든다(순환 import 방지).

import { clockNow } from '@/domain/clock'
import type { ClockSetting } from '@/domain/state'

export type Clock = {
  now(): number
  realNow(): number
}

export function createClock(readSetting: () => ClockSetting): Clock {
  function realNow(): number {
    return Date.now()
  }
  function now(): number {
    return clockNow(readSetting(), realNow())
  }
  return { now, realNow }
}
