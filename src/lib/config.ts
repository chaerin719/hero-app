// 앱 설정값. 정책 기본값 중 발표 전에 바꿀 수 있는 것만 둔다.
// 기준: design/plan.md 3절(영상 완료 규칙 — 명세 D03 변경), architecture-decisions E1.

import { CHAT_TEXT_MAX } from '@/domain/chatApi'
import type { VideoCompletionRule } from '@/domain/watch'

export const APP_CONFIG = {
  // 'onExit': 영상 화면에서 나가면 완료. 'watch90': 고유 재생 구간 90% 이상(D03 원안). 판정은 domain/watch.ts.
  videoCompletionRule: 'onExit' as VideoCompletionRule,
  // 광고 시뮬레이션 길이(06.3: 5초 시연 타이머).
  adDurationMs: 5000,
  // 우승 로딩 노출 시간(D02: 약 2초 후 홈).
  winnerLoadingMs: 2000,
  // 채팅 메시지 길이 상한(D01). /api/chat 서버 검사와 같은 값.
  chatMessageMax: CHAT_TEXT_MAX,
}
