// 딤 레이어: 화면 틀 전체를 덮는 딤과 그 위 내용. 내용의 위치는 쓰는 쪽이 정한다.
// 기준: 명세 04장 모달(딤 처리, 닫기 규칙)·접근성(모달 focus trap). 딤 색은 Figma의 두 가지 —
// 확인 창 검정 40%(03-8 35:4276 · 02-3 35:4263), 데일리 미션 남색 60%(02-2 35:4234).
// 키보드: useDialogFocus(focus trap·Esc = onDismiss). 딤 버튼은 Tab 순서에서 뺀다(키보드는 Esc로 닫는다).

import { useRef, type ReactNode } from 'react'
import { useDialogFocus } from './useDialogFocus'

export type OverlayTone = 'neutral' | 'deep'

const TONE_CLASS: Record<OverlayTone, string> = {
  neutral: 'bg-black/40',
  deep: 'bg-dim-deep',
}

type Props = {
  screenId: string
  tone: OverlayTone
  children: ReactNode
  // 없으면 딤을 눌러도·Esc를 눌러도 닫히지 않는다(02-3 레벨업은 '확인'으로만 닫는다).
  onDismiss?: () => void
}

export function Overlay({ screenId, tone, children, onDismiss }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  useDialogFocus(rootRef, onDismiss)
  const dimClass = `absolute inset-0 ${TONE_CLASS[tone]}`
  return (
    <div ref={rootRef} tabIndex={-1} className="absolute inset-0 z-50 outline-none" data-screen={screenId}>
      {onDismiss === undefined ? (
        <div className={dimClass} />
      ) : (
        <button type="button" tabIndex={-1} aria-label="닫기" className={dimClass} onClick={onDismiss} />
      )}
      {children}
    </div>
  )
}
