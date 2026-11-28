// 화면 표시용 형식. 기준: Figma 03-2 '23:40'·03-3 '03:12 / 23:40'·03-11 '00:28'(분:초 두 자리).

// 초 → 'MM:SS'. 한 시간이 넘어도 분으로 센다(회차 길이 24분 안팎).
export function formatClock(totalSec: number): string {
  const whole = Math.max(0, Math.floor(totalSec))
  const minutes = Math.floor(whole / 60)
  const seconds = whole % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}
