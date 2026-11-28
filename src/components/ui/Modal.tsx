// 공통 모달: 딤 배경 + 아래쪽 패널. 모바일 화면 틀 안에 겹쳐 그린다.
// 기준: 명세 04장 모달(딤 처리, 내용에 따른 높이, 닫기 규칙), 02장(팝업은 Modal로 구현).
// TODO(5-9): focus trap·Esc 닫기(명세 04장 접근성).

import type { ReactNode } from 'react'

type Props = {
  screenId: string
  title: string
  children: ReactNode
  onDismiss?: () => void
}

export function Modal({ screenId, title, children, onDismiss }: Props) {
  function handleBackdrop() {
    if (onDismiss !== undefined) {
      onDismiss()
    }
  }
  return (
    <div className="absolute inset-0 z-50 flex items-end" data-screen={screenId}>
      <button type="button" aria-label="닫기" className="absolute inset-0 bg-black/50" onClick={handleBackdrop} />
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative w-full rounded-t-xl bg-bg-surface px-xl pt-xl pb-[calc(var(--spacing-xl)+env(safe-area-inset-bottom))]"
      >
        <h2 className="text-title-m font-bold">{title}</h2>
        <div className="mt-md">{children}</div>
      </section>
    </div>
  )
}
