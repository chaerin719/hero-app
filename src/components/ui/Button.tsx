// 공통 버튼(Primary/Secondary/Ghost). 기준: 명세 04장 모달·접근성(터치 영역 44px).
// TODO(5-1): Figma 버튼 컴포넌트 세부(높이·그림자) 반영.

import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost'

const VARIANT_CLASS: Record<Variant, string> = {
  primary: 'bg-bg-brand text-text-on-brand disabled:bg-bg-overlay disabled:text-text-disabled',
  secondary: 'bg-bg-surface text-text-brand border border-border-brand disabled:border-border-default disabled:text-text-disabled',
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
      className={`min-h-11 rounded-lg px-md text-label-l font-bold ${VARIANT_CLASS[variant]} ${width} ${className}`}
      {...rest}
    />
  )
}
