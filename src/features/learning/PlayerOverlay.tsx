// 영상 플레이어(402×226) 위에 얹는 조작부. 재생 상태·시각은 VideoSession이 갖고, 여기서는 그리기와 누름 전달만 한다.
// 기준: Figma 03-3 video-player 9:2042(스크림 위 45%→35% 지점 0→아래 55%, 이전 48 · 재생 64 · 다음 48 사이 28px를 위 81px에,
// 시각 왼쪽 30px·위 176px, 재생 막대 342×4를 위 202px), 03-4 9:2089(스크림 25%, 재생 56px 가운데, 반복 아이콘 18px·문구를 위 174px,
// 반복 막대 342×6 + 양 끝 흰 표시 3px를 위 202px).
// 재생 중에는 가운데 버튼을 숨기고, 화면을 누르면 보였다 숨겼다 한다(Figma는 멈춘 상태만 그렸다).

import type { MouseEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { PauseIcon, PlayIcon, StepIcon } from './PlayerIcons'

type Common = {
  controlsShown: boolean
  playing: boolean
  onTogglePlay: () => void
  onToggleControls: () => void
}

type LinesProps = Common & {
  timeLabel: string
  // 0~1
  progress: number
  canStepNext: boolean
  onStep: (direction: 'previous' | 'next') => void
  // 0~1 지점으로 이동
  onSeek: (ratio: number) => void
}

// 03-3: 전체 흐름 재생(이전 대사 · 재생/일시정지 · 다음 대사, 시각, 재생 막대).
export function LinesOverlay({ controlsShown, playing, onTogglePlay, onToggleControls, timeLabel, progress, canStepNext, onStep, onSeek }: LinesProps) {
  function stepPrevious() {
    onStep('previous')
  }
  function stepNext() {
    onStep('next')
  }
  function handleSeek(event: MouseEvent<HTMLButtonElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    onSeek((event.clientX - box.left) / box.width)
  }
  return (
    <>
      <span aria-hidden className="absolute inset-0 bg-gradient-to-b from-scrim-scene-top via-transparent via-35% to-scrim-player-bottom" />
      <button type="button" aria-label={controlsShown ? '조작 숨기기' : '조작 보이기'} onClick={onToggleControls} className="absolute inset-0" />
      {controlsShown && (
        <div className="absolute top-[81px] left-1/2 flex -translate-x-1/2 items-center gap-[28px]">
          <button type="button" aria-label="이전 대사" onClick={stepPrevious} className="flex size-12 items-center justify-center rounded-full border border-border-default bg-bg-surface">
            <StepIcon direction="previous" />
          </button>
          <button
            type="button"
            aria-label={playing ? '일시정지' : '재생'}
            onClick={onTogglePlay}
            className="flex size-16 items-center justify-center rounded-full border border-border-default bg-bg-surface"
          >
            {playing ? <PauseIcon size="large" /> : <PlayIcon size="large" />}
          </button>
          <button
            type="button"
            aria-label="다음 대사"
            disabled={!canStepNext}
            onClick={stepNext}
            className="flex size-12 items-center justify-center rounded-full border border-border-default bg-bg-surface disabled:opacity-50"
          >
            <StepIcon direction="next" />
          </button>
        </div>
      )}
      <span className="pointer-events-none absolute top-[176px] left-[30px] text-caption whitespace-nowrap text-text-on-brand">{timeLabel}</span>
      {/* 누르는 영역은 막대(4px)보다 넓게 20px. 막대는 Figma 위 202px 그대로. */}
      <button type="button" aria-label="재생 위치 이동" onClick={handleSeek} className="absolute top-[194px] left-[30px] h-5 w-[342px]">
        <span className="absolute top-2 left-0 block h-1 w-full overflow-hidden rounded-[2px] bg-player-track">
          <span className="block h-full bg-bg-brand" style={{ width: `${progress * 100}%` }} />
        </span>
      </button>
    </>
  )
}

type LoopProps = Common & {
  elapsedSec: number
  lengthSec: number
}

// 03-4: 고른 대사 구간 반복(재생/일시정지, 반복 문구, 반복 막대).
export function LoopOverlay({ controlsShown, playing, onTogglePlay, onToggleControls, elapsedSec, lengthSec }: LoopProps) {
  const progress = lengthSec > 0 ? Math.min(1, elapsedSec / lengthSec) : 0
  return (
    <>
      {controlsShown && <span aria-hidden className="absolute inset-0 bg-scrim-cover" />}
      <button type="button" aria-label={controlsShown ? '조작 숨기기' : '조작 보이기'} onClick={onToggleControls} className="absolute inset-0" />
      {controlsShown && (
        <button
          type="button"
          aria-label={playing ? '일시정지' : '재생'}
          onClick={onTogglePlay}
          className="absolute top-[85px] left-[173px] flex size-14 items-center justify-center rounded-full border border-border-default bg-bg-surface"
        >
          {playing ? <PauseIcon size="small" /> : <PlayIcon size="small" />}
        </button>
      )}
      <span aria-hidden className="pointer-events-none absolute top-[174px] left-[30px] block size-[18px]">
        <img src="/assets/icon/repeat.svg" alt="" width={15.5} height={17} className="absolute top-[0.5px] left-[1.25px]" draggable={false} />
      </span>
      <span className="pointer-events-none absolute top-[174px] left-[54px] text-caption whitespace-nowrap text-text-on-brand">
        선택 구간 반복 · {Math.floor(elapsedSec)}초 / {Math.round(lengthSec)}초
      </span>
      <span aria-hidden className="pointer-events-none absolute top-[202px] left-[30px] block h-1.5 w-[342px] overflow-hidden rounded-[3px] bg-player-track">
        <span className="absolute inset-y-0 left-0 block bg-bg-brand" style={{ width: `${progress * 100}%` }} />
        <span className="absolute inset-y-0 left-0 block w-[3px] bg-white" />
        <span className="absolute inset-y-0 right-0 block w-[3px] bg-white" />
      </span>
    </>
  )
}

type FailedProps = {
  onRetry: () => void
}

// E04: 재생 오류 안내 + 다시 시도. 뒤로는 머리의 뒤로 버튼.
export function FailedOverlay({ onRetry }: FailedProps) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-sm bg-scrim-bottom px-[30px] text-center">
      <p className="text-body-m text-text-on-brand">영상을 불러올 수 없어요.</p>
      <Button variant="secondary" onClick={onRetry}>
        다시 시도
      </Button>
    </div>
  )
}
