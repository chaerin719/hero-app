// 화면이 1초마다 현재 시각(clock.now)으로 다시 그려지게 하는 훅. 카운트다운·남은 시간 표시에 쓴다.
// 기준: architecture-decisions C2(열린 화면 1초 tick).

import { useEffect, useState } from 'react'
import { clock } from '@/lib/store'

export function useNow(): number {
  const [now, setNow] = useState(clock.now)
  useEffect(function startTicking() {
    function tick() {
      setNow(clock.now())
    }
    const timer = window.setInterval(tick, 1000)
    return function stopTicking() {
      window.clearInterval(timer)
    }
  }, [])
  return now
}
