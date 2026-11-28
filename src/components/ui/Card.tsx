// 공통 카드와 목록 행. 기준: 명세 04장 디자인 시스템(카드 재사용).

import type { ReactNode } from 'react'

type CardProps = {
  children: ReactNode
  className?: string
}

export function Card({ children, className = '' }: CardProps) {
  return <div className={`rounded-lg bg-bg-surface p-md ${className}`}>{children}</div>
}

// 목록 안에서 쓸 때는 value + onSelect로 넘겨 화살표 함수를 겹치지 않는다.
type RowProps = {
  title: string
  subtitle?: string
  trailing?: ReactNode
  disabled?: boolean
  value?: string
  onSelect?: (value: string) => void
}

export function ListRow({ title, subtitle, trailing, disabled = false, value = '', onSelect }: RowProps) {
  function handleClick() {
    if (onSelect !== undefined) {
      onSelect(value)
    }
  }
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={handleClick}
      className="flex min-h-14 w-full items-center gap-sm rounded-lg bg-bg-surface px-md py-sm text-left disabled:opacity-50"
    >
      <span className="flex-1">
        <span className="block text-label-l font-bold">{title}</span>
        {subtitle !== undefined && <span className="block text-body-m text-text-tertiary">{subtitle}</span>}
      </span>
      {trailing}
    </button>
  )
}

type EmptyProps = {
  message: string
  action?: ReactNode
}

export function EmptyState({ message, action }: EmptyProps) {
  return (
    <div className="flex flex-col items-center gap-md py-xl text-center text-body-m text-text-tertiary">
      <p>{message}</p>
      {action}
    </div>
  )
}
