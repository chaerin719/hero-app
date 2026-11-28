// 화면 한 장의 틀: 머리(뒤로·제목) + 세로 스크롤 본문. data-screen에 명세 화면 ID를 단다(리허설 확인용).
// 기준: 명세 04장 레이아웃(콘텐츠 영역만 세로 스크롤), 뒤로가기.

import type { ReactNode } from 'react'

type Props = {
  screenId: string
  title?: string
  onBack?: () => void
  right?: ReactNode
  children: ReactNode
}

export function Screen({ screenId, title, onBack, right, children }: Props) {
  const hasHeader = title !== undefined || onBack !== undefined
  return (
    <div className="flex h-full flex-col bg-bg-base" data-screen={screenId}>
      {hasHeader && (
        <header className="flex h-14 shrink-0 items-center gap-xs px-md">
          {onBack !== undefined && (
            <button type="button" aria-label="뒤로" className="h-11 w-11 text-title-m" onClick={onBack}>
              ‹
            </button>
          )}
          <h1 className="flex-1 text-title-s font-medium">{title}</h1>
          {right}
        </header>
      )}
      <div className="flex-1 overflow-y-auto px-md pb-md">{children}</div>
    </div>
  )
}
