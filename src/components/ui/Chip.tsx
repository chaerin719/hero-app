// 칩(분류 표시). 기준: Figma Chip(1:75 — 01-4 selection-summary 9:1803에서 읽음).

import type { ReactNode } from 'react'

type Props = {
  children: ReactNode
}

export function Chip({ children }: Props) {
  return (
    <span className="inline-flex min-h-10 items-center justify-center rounded-full border border-border-default bg-bg-surface-raised px-md py-xs text-label-m font-bold text-text-secondary">
      {children}
    </span>
  )
}
