// 공통 버튼(Primary/Secondary/Ghost). 높이 52px, 모서리 16px, 좌우 24px.
// 기준: Figma Button(1:46 — 01-1·01-2·01-3 footer에서 읽음: Primary 9:1728, Secondary 9:1777, Secondary 비활성 9:1727),
// 명세 04장 모달·접근성(터치 영역 44px 이상).
// Figma 설명의 Primary '블루 글로우'는 FINAL 화면에 그려져 있지 않아 넣지 않았다(화면 기준).

import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost'

const VARIANT_CLASS: Record<Variant, string> = {
  primary: 'bg-bg-brand text-text-on-brand disabled:bg-bg-overlay disabled:text-text-disabled',
  secondary:
    'border-[1.5px] border-border-brand bg-bg-surface-raised text-text-brand disabled:border-border-default disabled:bg-bg-surface disabled:text-text-disabled',
  ghost: 'bg-transparent text-text-secondary disabled:text-text-disabled',
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
  block?: boolean
}

export function Button({ variant = 'primary', block = false, className = '', type = 'button', ...rest }: Props) {
  const width = block ? 'w-full' : ''
  return (
    <button
      type={type}
      className={`inline-flex min-h-[52px] items-center justify-center gap-xs rounded-lg px-xl text-label-l font-bold ${VARIANT_CLASS[variant]} ${width} ${className}`}
      {...rest}
    />
  )
}
