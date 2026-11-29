// 가운데 확인 창: 딤(검정 40%) + 342px 흰 카드(모서리 20px, 위아래 24px·좌우 20px, 사이 20px), 내용은 가운데 정렬.
// 기준: Figma 03-8 Modal / 토큰 사용(35:4277), 02-3 Modal / 레벨업(35:4264) — 두 카드의 틀이 같다. 명세 04장 모달.
// 아래쪽 패널(Modal)과 따로 둔다: Figma 확인 창은 화면 가운데 카드다.
// width 'wide' = 05-3 주간 랭킹 결과(35:3891 — 382px, 좌우 10px): 순위 행 3개가 들어가는 넓은 카드.

import type { ReactNode } from 'react'
import { Overlay } from './Overlay'

type Width = 'default' | 'wide'

const WIDTH_CLASS: Record<Width, { frame: string; card: string }> = {
  default: { frame: 'px-[30px]', card: 'max-w-[342px]' },
  wide: { frame: 'px-[10px]', card: 'max-w-[382px]' },
}

type Props = {
  screenId: string
  label: string
  children: ReactNode
  onDismiss?: () => void
  width?: Width
}

export function CenterDialog({ screenId, label, children, onDismiss, width = 'default' }: Props) {
  const look = WIDTH_CLASS[width]
  return (
    <Overlay screenId={screenId} tone="neutral" onDismiss={onDismiss}>
      <div className={`pointer-events-none absolute inset-0 flex items-center justify-center ${look.frame}`}>
        <section
          role="dialog"
          aria-modal="true"
          aria-label={label}
          className={`pointer-events-auto flex w-full flex-col items-center gap-lg rounded-[20px] bg-bg-surface px-lg py-xl ${look.card}`}
        >
          {children}
        </section>
      </div>
    </Overlay>
  )
}

type HeadingProps = {
  title: string
  description: string
  // 06-6·06-7(35:3990·35:4068)은 설명 14px, 글자 상자 높이 1.2배(Figma 'normal' 줄 높이).
  compact?: boolean
}

// 03-8 제목(22px)·설명(15px).
export function DialogHeading({ title, description, compact = false }: HeadingProps) {
  const descriptionClass = compact ? 'text-[14px]' : 'text-[15px]'
  const leadingClass = compact ? 'leading-[1.2]' : ''
  return (
    <div className={`flex w-full flex-col items-center gap-xs text-center ${leadingClass}`}>
      <h2 className="text-[22px] font-bold text-text-primary">{title}</h2>
      <p className={`${descriptionClass} text-text-secondary`}>{description}</p>
    </div>
  )
}

type BalanceProps = {
  label: string
  value: string
}

// 확인 창 안의 잔액 줄(03-8 35:4278 '보유 토큰' · 03-9 35:4292 '현재 보유 토큰'): 연한 배경 상자, 이름 14px · 값 17px 브랜드.
export function DialogBalance({ label, value }: BalanceProps) {
  return (
    <div className="flex w-full items-center justify-between rounded-[12px] bg-bg-base px-[14px] py-md whitespace-nowrap">
      <span className="text-body-m font-medium text-text-secondary">{label}</span>
      <span className="text-[17px] font-bold text-text-brand">{value}</span>
    </div>
  )
}
