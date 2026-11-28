// 딤 레이어: 화면 틀 전체를 덮는 딤과 그 위 내용. 내용의 위치는 쓰는 쪽이 정한다.
// 기준: 명세 04장 모달(딤 처리, 닫기 규칙). 딤 색은 Figma의 두 가지 —
// 확인 창 검정 40%(03-8 35:4276 · 02-3 35:4263), 데일리 미션 남색 60%(02-2 35:4234).
// TODO(5-9): focus trap·Esc 닫기(명세 04장 접근성).

import type { ReactNode } from 'react'

export type OverlayTone = 'neutral' | 'deep'

const TONE_CLASS: Record<OverlayTone, string> = {
  neutral: 'bg-black/40',
  deep: 'bg-dim-deep',
}

type Props = {
  screenId: string
  tone: OverlayTone
  children: ReactNode
  // 없으면 딤을 눌러도 닫히지 않는다(02-3 레벨업은 '확인'으로만 닫는다).
  onDismiss?: () => void
}

export function Overlay({ screenId, tone, children, onDismiss }: Props) {
  const dimClass = `absolute inset-0 ${TONE_CLASS[tone]}`
  return (
    <div className="absolute inset-0 z-50" data-screen={screenId}>
      {onDismiss === undefined ? <div className={dimClass} /> : <button type="button" aria-label="닫기" className={dimClass} onClick={onDismiss} />}
      {children}
    </div>
  )
}
