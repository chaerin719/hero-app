// 칩(필터·분류). onSelect가 있으면 누를 수 있는 버튼(aria-pressed), 없으면 표시용.
// 기준: Figma Chip(1:75 — 03-1 9:1960·9:1961, 03-5 9:2159·9:2160, 01-4 9:1803). 선택은 브랜드 테두리 1.5px + 하늘색 배경.

import type { ReactNode } from 'react'

type Props = {
  children: ReactNode
  selected?: boolean
  // 목록 안에서 쓸 때는 value + onSelect로 넘겨 화살표 함수를 겹치지 않는다.
  value?: string
  onSelect?: (value: string) => void
}

const BASE = 'inline-flex min-h-10 shrink-0 items-center justify-center rounded-full px-md py-xs text-label-m font-bold whitespace-nowrap'
const SELECTED = 'border-[1.5px] border-border-brand bg-bg-brand-subtle text-text-primary'
const UNSELECTED = 'border border-border-default bg-bg-surface-raised text-text-secondary'

export function Chip({ children, selected = false, value = '', onSelect }: Props) {
  const look = selected ? SELECTED : UNSELECTED
  if (onSelect === undefined) {
    return <span className={`${BASE} ${look}`}>{children}</span>
  }
  function handleClick() {
    if (onSelect !== undefined) {
      onSelect(value)
    }
  }
  return (
    <button type="button" aria-pressed={selected} onClick={handleClick} className={`${BASE} ${look}`}>
      {children}
    </button>
  )
}
