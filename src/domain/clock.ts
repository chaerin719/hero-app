// 시계 설정에서 현재 시각을 계산하는 순수 함수. 실제 시각(Date.now)은 lib/clock이 넣어 준다.
// 기준: architecture-decisions C1(현재 시각 = 기준 시각 + 실제 경과), D3(준비 상태 D는 첫 입력까지 정지).

import type { ClockSetting } from './state'

export function clockNow(setting: ClockSetting, realNowMs: number): number {
  if (setting.kind === 'real') {
    return realNowMs
  }
  if (setting.kind === 'frozen') {
    return setting.atMs
  }
  return setting.baseMs + (realNowMs - setting.realStartMs)
}

// 시계 상태 전이:
// | 지금 상태 | 사건            | 다음 상태                         |
// | frozen    | 첫 사용자 입력  | running(멈춘 시각부터 실제 경과) |
// | real      | 입력            | 그대로                            |
// | running   | 입력            | 그대로                            |
export function startClockOnInput(setting: ClockSetting, realNowMs: number): ClockSetting {
  if (setting.kind !== 'frozen') {
    return setting
  }
  return { kind: 'running', baseMs: setting.atMs, realStartMs: realNowMs }
}
