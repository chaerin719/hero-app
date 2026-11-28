// 가운데 확인 창: 딤(검정 40%) + 342px 흰 카드(모서리 20px, 위아래 24px·좌우 20px, 사이 20px), 제목·설명 가운데 정렬.
// 기준: Figma 03-8 Modal / 토큰 사용(35:4277), dim(35:4276). 명세 04장 모달(딤 처리, 닫기 규칙).
// 아래쪽 패널(Modal)과 따로 둔다: Figma 확인 창은 화면 가운데 카드다. 다른 모달의 Figma 반영은 각 막 세션에서.
// TODO(5-9): focus trap·Esc 닫기(명세 04장 접근성).

import type { ReactNode } from 'react'

type Props = {
  screenId: string
  title: string
  description: string
  children: ReactNode
  onDismiss: () => void
}

export function CenterDialog({ screenId, title, description, children, onDismiss }: Props) {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center px-[30px]" data-screen={screenId}>
      <button type="button" aria-label="닫기" className="absolute inset-0 bg-black/40" onClick={onDismiss} />
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative flex w-full max-w-[342px] flex-col items-center gap-lg rounded-[20px] bg-bg-surface px-lg py-xl"
      >
        <div className="flex w-full flex-col items-center gap-xs text-center">
          <h2 className="text-[22px] font-bold text-text-primary">{title}</h2>
          <p className="text-[15px] text-text-secondary">{description}</p>
        </div>
        {children}
      </section>
    </div>
  )
}
