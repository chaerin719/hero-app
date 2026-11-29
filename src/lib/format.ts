// 화면 표시용 형식. 기준: Figma 03-2 '23:40'·03-3 '03:12 / 23:40'·03-11 '00:28'(분:초 두 자리),
// 06-1 최근 대화 시각('방금'·'어제'·'3일 전'·'1주 전'), 06-2 날짜 구분('2026年 6月 2日'), 05-1 점수 '+1,240'·마감 '1시간 24분 전'.

import type { ChatAccess } from '@/domain/chat'
import { DAY_MS, kstDateKey } from '@/domain/time'

const MINUTE_MS = 60 * 1000

const HOUR_MS = 60 * MINUTE_MS

// 초 → 'MM:SS'. 한 시간이 넘어도 분으로 센다(회차 길이 24분 안팎).
export function formatClock(totalSec: number): string {
  const whole = Math.max(0, Math.floor(totalSec))
  const minutes = Math.floor(whole / 60)
  const seconds = whole % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

// 06-1 최근 대화 시각. 오늘은 분·시간, 지난 날은 KST 날짜 차이로 센다.
export function formatRelativeTime(atMs: number, nowMs: number): string {
  const elapsed = Math.max(0, nowMs - atMs)
  if (elapsed < MINUTE_MS) {
    return '방금'
  }
  const days = Math.round((Date.parse(kstDateKey(nowMs)) - Date.parse(kstDateKey(atMs))) / DAY_MS)
  if (days <= 0) {
    if (elapsed < HOUR_MS) {
      return `${Math.floor(elapsed / MINUTE_MS)}분 전`
    }
    return `${Math.floor(elapsed / HOUR_MS)}시간 전`
  }
  if (days === 1) {
    return '어제'
  }
  if (days < 7) {
    return `${days}일 전`
  }
  return `${Math.floor(days / 7)}주 전`
}

// 06-2 날짜 구분: 'YYYY-MM-DD' → '2026年 6月 2日'.
export function formatChatDate(dateKey: string): string {
  const [year, month, day] = dateKey.split('-')
  return `${year}年 ${Number(month)}月 ${Number(day)}日`
}

// 남은 채팅 횟수(06-1 '채팅 가능 1회', 06-2 '채팅 1회'). PREMIUM은 '무제한'(06.3 횟수 표시 무제한).
export function formatChatAccess(access: ChatAccess): string {
  if (access.kind === 'unlimited') {
    return '무제한'
  }
  return `${access.remaining}회`
}

// 'YYYY-MM-DD' → '12월 1일'(07-4 다음 결제일).
export function formatMonthDay(dateKey: string): string {
  const [, monthText, dayText] = dateKey.split('-')
  return `${Number(monthText)}월 ${Number(dayText)}일`
}

const GAIN_FORMAT = new Intl.NumberFormat('ko-KR')

// 랭킹 점수(05-1 '+1,240', 05-2 '+150°'): 양수는 '+', 0은 부호 없이(05-2 '0점이면 0 표시'). 단위는 부르는 쪽이 붙인다.
export function formatGain(value: number): string {
  if (value > 0) {
    return `+${GAIN_FORMAT.format(value)}`
  }
  return GAIN_FORMAT.format(value)
}

// 05-1 마감까지 남은 시간('마감 1시간 24분 전'). 한 시간 안쪽은 초까지 보여 자정 직전 카운트다운이 움직이게 한다.
export function formatDeadline(remainingMs: number): string {
  const totalSec = Math.max(0, Math.floor(remainingMs / 1000))
  const days = Math.floor(totalSec / 86400)
  const hours = Math.floor((totalSec % 86400) / 3600)
  const minutes = Math.floor((totalSec % 3600) / 60)
  const seconds = totalSec % 60
  if (days > 0) {
    return `${days}일 ${hours}시간 전`
  }
  if (hours > 0) {
    return `${hours}시간 ${minutes}분 전`
  }
  return `${minutes}분 ${seconds}초 전`
}
