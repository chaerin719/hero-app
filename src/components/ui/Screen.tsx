// 화면 한 장의 틀: 머리(뒤로·제목) + 세로 스크롤 본문. data-screen에 명세 화면 ID를 단다(리허설 확인용).
// 기준: 명세 04장 레이아웃(콘텐츠 영역만 세로 스크롤), Figma top-bar(03-5 9:2150 — 위 54px(상태 표시줄 자리)·좌우 20px·아래 8px,
// 뒤로 44px, 제목 Title/L), body(좌우 30px).

import type { ReactNode } from 'react'
import { BackButton } from './BackButton'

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
        <header className="flex shrink-0 items-center gap-sm px-lg pt-[54px] pb-xs">
          {onBack !== undefined && <BackButton onBack={onBack} />}
          <h1 className="min-w-0 flex-1 text-title-l font-bold text-text-primary">{title}</h1>
          {right}
        </header>
      )}
      <div className="flex-1 overflow-y-auto px-[30px] pt-2xs pb-md">{children}</div>
    </div>
  )
}
