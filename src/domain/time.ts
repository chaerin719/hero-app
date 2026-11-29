// KST 날짜·주차·월 키와 경계 시각 계산.
// 기준: 명세 07.1(주차 = 월요일 날짜 YYYY-MM-DD, 현지 PC 시간대 무관), architecture-decisions C4.
// 판단 표 C4는 Intl timeZone을 적었지만, KST는 일광절약시간이 없어 고정 +9시간 계산과 결과가 같고 더 단순하다.

const HOUR_MS = 60 * 60 * 1000

export const DAY_MS = 24 * HOUR_MS

export const WEEK_MS = 7 * DAY_MS

const KST_OFFSET_MS = 9 * HOUR_MS

function kstIso(ms: number): string {
  return new Date(ms + KST_OFFSET_MS).toISOString()
}

// 월요일 = 0 ... 일요일 = 6
function daysSinceKstMonday(ms: number): number {
  const sundayZero = new Date(ms + KST_OFFSET_MS).getUTCDay()
  return (sundayZero + 6) % 7
}

export function startOfKstDayMs(ms: number): number {
  return Math.floor((ms + KST_OFFSET_MS) / DAY_MS) * DAY_MS - KST_OFFSET_MS
}

export function kstDateKey(ms: number): string {
  return kstIso(ms).slice(0, 10)
}

// 'YYYY-MM-DD' 날짜 키를 days일 옮긴다(연속 학습의 어제 계산).
export function shiftDateKey(dateKey: string, days: number): string {
  const ms = Date.parse(`${dateKey}T00:00:00Z`) + days * DAY_MS
  return new Date(ms).toISOString().slice(0, 10)
}

export function kstMonthKey(ms: number): string {
  return kstIso(ms).slice(0, 7)
}

// 다음 KST 달의 1일 날짜 키(07-4 다음 결제일 — 월 갱신은 KST 달력 월, D07).
export function nextKstMonthStartKey(ms: number): string {
  const [yearText, monthText] = kstMonthKey(ms).split('-')
  const year = Number(yearText)
  const month = Number(monthText)
  if (month === 12) {
    return `${year + 1}-01-01`
  }
  return `${year}-${String(month + 1).padStart(2, '0')}-01`
}

export function kstWeekKey(ms: number): string {
  const mondayMs = startOfKstDayMs(ms) - daysSinceKstMonday(ms) * DAY_MS
  return kstDateKey(mondayMs)
}

// 주차 키(월요일 날짜)의 KST 00:00 시각.
export function kstWeekStartMs(weekKey: string): number {
  return Date.parse(`${weekKey}T00:00:00Z`) - KST_OFFSET_MS
}

export function nextKstWeekStartMs(ms: number): number {
  return startOfKstDayMs(ms) + (7 - daysSinceKstMonday(ms)) * DAY_MS
}

// 이번 KST 주의 일요일 hour:minute. 준비 상태 D의 시작 시각(D3)에 쓴다.
export function kstSundayAtMs(ms: number, hour: number, minute: number): number {
  const sundayStart = startOfKstDayMs(ms) + (6 - daysSinceKstMonday(ms)) * DAY_MS
  return sundayStart + hour * HOUR_MS + minute * 60 * 1000
}
