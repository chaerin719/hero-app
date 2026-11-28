// 화면 한 장의 틀: 머리(뒤로·제목) + 세로 스크롤 본문 + (있으면) 스크롤 밖 아래 버튼 줄. data-screen에 명세 화면 ID를 단다(리허설 확인용).
// 기준: 명세 04장 레이아웃(콘텐츠 영역만 세로 스크롤), Figma top-bar(03-5 9:2150 — 위 54px(상태 표시줄 자리)·좌우 20px·아래 8px,
// 뒤로 44px, 제목 Title/L), body(좌우 30px). 04장 복습 화면 top-bar(04-2 9:2409)는 제목이 Title/M이라 titleSize로 고른다.
// footer는 04-2·04-7·04-8 cta(9:2425 — 좌우 30px·위아래 12px)처럼 본문 스크롤과 따로 아래에 붙는 줄.

import type { ReactNode } from 'react'
import { BackButton } from './BackButton'

type TitleSize = 'l' | 'm'

const TITLE_CLASS: Record<TitleSize, string> = {
  l: 'text-title-l',
  m: 'text-title-m',
}

type Props = {
  screenId: string
  title?: string
  titleSize?: TitleSize
  onBack?: () => void
  right?: ReactNode
  footer?: ReactNode
  children: ReactNode
}

export function Screen({ screenId, title, titleSize = 'l', onBack, right, footer, children }: Props) {
  const hasHeader = title !== undefined || onBack !== undefined
  return (
    <div className="flex h-full flex-col bg-bg-base" data-screen={screenId}>
      {hasHeader && (
        <header className="flex shrink-0 items-center gap-sm px-lg pt-[54px] pb-xs">
          {onBack !== undefined && <BackButton onBack={onBack} />}
          <h1 className={`min-w-0 flex-1 font-bold text-text-primary ${TITLE_CLASS[titleSize]}`}>{title}</h1>
          {right}
        </header>
      )}
      <div className="flex-1 overflow-y-auto px-[30px] pt-2xs pb-md">{children}</div>
      {footer !== undefined && <div className="shrink-0 px-[30px] py-sm">{footer}</div>}
    </div>
  )
}
