// 단계형 화면 틀: 진행 점 + 제목·부제 + 본문 + 아래 '이전/다음'. 본문만 세로 스크롤.
// 기준: Figma 01-2(9:1684)·01-3(9:1732)·01-4(9:1783) 공통 배치 — 본문 위 76px, 좌우 30px, 아래 56px, 이전 버튼 108px.
// 이전이 없는 첫 단계는 Figma 01-2처럼 '이전'을 비활성으로 둔다.

import type { CSSProperties, ReactNode } from 'react'
import { Button } from './Button'

type Props = {
  screenId: string
  step: number
  stepCount: number
  title: string
  subtitle: string
  // 진행 점·제목·본문 사이 간격(px). Figma 01-2·01-4는 28, 01-3은 24.
  gap: number
  nextLabel: string
  nextDisabled: boolean
  onNext: () => void
  onBack?: () => void
  children: ReactNode
}

export function StepScreen(props: Props) {
  const bodyStyle: CSSProperties = { rowGap: props.gap }
  return (
    <div className="flex h-full flex-col bg-bg-base" data-screen={props.screenId}>
      <div className="relative min-h-0 flex-1">
        <div className="flex h-full flex-col items-center overflow-y-auto px-[30px] pt-[76px] pb-[60px]" style={bodyStyle}>
          <StepDots step={props.step} stepCount={props.stepCount} />
          <div className="flex flex-col items-center gap-[6px] text-center">
            <h1 className="text-title-l font-bold text-text-primary">{props.title}</h1>
            <p className="text-body-m text-text-secondary">{props.subtitle}</p>
          </div>
          <div className="w-full max-w-[342px]">{props.children}</div>
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[60px] bg-gradient-to-b from-bg-base/0 to-bg-base" />
      </div>
      <footer className="flex shrink-0 items-center gap-sm px-[30px] pb-[56px]">
        <Button variant="secondary" className="w-[108px] shrink-0" disabled={props.onBack === undefined} onClick={props.onBack}>
          이전
        </Button>
        <Button className="flex-1" disabled={props.nextDisabled} onClick={props.onNext}>
          {props.nextLabel}
        </Button>
      </footer>
    </div>
  )
}

type DotsProps = {
  step: number
  stepCount: number
}

function StepDots({ step, stepCount }: DotsProps) {
  const dots: ReactNode[] = []
  for (let index = 1; index <= stepCount; index += 1) {
    const shape = index === step ? 'w-6 bg-bg-brand' : 'w-2 bg-bg-overlay'
    dots.push(<span key={index} className={`block h-2 rounded-[4px] ${shape}`} />)
  }
  return (
    <div className="flex items-center gap-xs" role="img" aria-label={`${stepCount}단계 중 ${step}단계`}>
      {dots}
    </div>
  )
}
