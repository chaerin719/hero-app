// 03-3 영상 대사 · 03-4 영상 문장/단어(같은 화면의 보기 상태). 재생·일시정지, 대사 이동, 대사·단어장·메모장 탭, 문장 구간 반복·저장.
// 기준: 명세 03.3 03-3(재생/일시정지, 대사 선택, 자막·단어장·메모장, 문장 저장/구간 이동, 영상 실패 재시도, 자막 없으면 안내)·
// 03-4(문장·핵심 단어, 저장/해제, 구간 반복, 표현 없으면 빈 상태), E04·E05·E07, D03,
// Figma node 9-2034·9-2081(top-bar 위 54px·좌우 20px·아래 8px, 플레이어 226px, body 위 8px·좌우 30px·사이 14px, 아래 70px 페이드).
// 완료 규칙은 APP_CONFIG.videoCompletionRule(domain/watch.ts). 기본 'onExit' = 머리의 뒤로 버튼으로 나가면 완료(plan.md 3절).
// Figma와 다른 곳: 머리 칩은 '1기 1화'만 보이고 ▼(회차 바꾸기)는 없다 — 학습 세션은 콘텐츠 하나에 묶여 있어 안에서 회차를 바꾸지 않는다.
// 클립은 클립 구간만 재생하고 끝에서 멈춘다(재생 막대·시각도 구간 기준).

import { useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { BackButton } from '@/components/ui/BackButton'
import { Chip } from '@/components/ui/Chip'
import { DialogueCard } from '@/components/ui/DialogueCard'
import { MaskIcon } from '@/components/ui/MaskIcon'
import { Tabs } from '@/components/ui/Tabs'
import { WordCard } from '@/components/ui/WordCard'
import { cuesBetween, episodeLabel, findClip, findEpisode, findWords, type Cue, type Episode, type Word } from '@/data/content'
import { MEMO_MAX, isSaved } from '@/domain/saved'
import type { ContentType } from '@/domain/state'
import { isVideoComplete, recordPlayback, type WatchedRange } from '@/domain/watch'
import { APP_CONFIG } from '@/lib/config'
import { formatClock } from '@/lib/format'
import { useHeroStore } from '@/lib/store'
import { FailedOverlay, LinesOverlay, LoopOverlay } from './PlayerOverlay'

type Props = {
  contentType: ContentType
  contentId: string
  // 완료 조건을 채우고 나감 → 03-10
  onComplete: () => void
  // 완료 조건을 못 채우고 나감(보상 없음, 세션은 남아 이어하기)
  onLeave: () => void
}

// 학습 범위: 클립 구간 또는 회차 전체.
type Range = {
  episode: Episode
  startSec: number
  endSec: number
}

function rangeOf(contentType: ContentType, contentId: string): Range | null {
  if (contentType === 'CLIP') {
    const clip = findClip(contentId)
    const episode = clip === undefined ? undefined : findEpisode(clip.episodeId)
    if (clip === undefined || episode === undefined) {
      return null
    }
    return { episode, startSec: clip.startSec, endSec: clip.endSec }
  }
  const episode = findEpisode(contentId)
  if (episode === undefined) {
    return null
  }
  return { episode, startSec: 0, endSec: episode.durationSec }
}

// 플레이어 상태 전이(재생·일시정지는 video 요소의 play/pause 사건으로 바뀐다):
// | 지금 상태 | 사건                                 | 다음 상태                  |
// | paused    | 재생 누름 → play                     | playing(controls hidden)   |
// | playing   | 화면 누름                            | playing(controls 반대로)   |
// | playing   | 일시정지 누름 · 클립 끝 · 영상 끝    | paused                     |
// | 아무 상태 | 영상 오류                            | failed                     |
// | failed    | 다시 시도                            | paused                     |
type Player = { kind: 'paused' } | { kind: 'playing'; controls: 'shown' | 'hidden' } | { kind: 'failed' }

// 보기 상태 전이:
// | 지금 상태            | 사건           | 다음 상태                                 |
// | lines · words · memo | 탭 누름        | 그 탭                                     |
// | lines                | 대사 카드 누름 | sentence(03-4, 그 대사 처음으로 이동·반복) |
// | sentence             | 돌아가기       | lines                                     |
type View = { kind: 'lines' } | { kind: 'words' } | { kind: 'memo' } | { kind: 'sentence'; cueId: string }

const TAB_ITEMS = [
  { value: 'lines', label: '대사' },
  { value: 'words', label: '단어장' },
  { value: 'memo', label: '메모장' },
]

// '이전 대사'를 눌렀을 때 지금 대사가 이만큼 넘게 지났으면 지금 대사 처음으로, 아니면 앞 대사로 간다.
const RESTART_CUE_SEC = 1.5

export function VideoSession({ contentType, contentId, onComplete, onLeave }: Props) {
  const range = rangeOf(contentType, contentId)
  if (range === null || range.episode.videoUrl === null) {
    return (
      <div className="flex h-full flex-col bg-bg-base" data-screen="03-3">
        <header className="flex shrink-0 items-center px-lg pt-[54px] pb-xs">
          <BackButton onBack={onLeave} />
        </header>
        <p className="px-[30px] pt-md text-body-m text-text-error">영상을 불러올 수 없어요.</p>
      </div>
    )
  }
  return <VideoStudy range={range} videoUrl={range.episode.videoUrl} onComplete={onComplete} onLeave={onLeave} />
}

type StudyProps = {
  range: Range
  videoUrl: string
  onComplete: () => void
  onLeave: () => void
}

function VideoStudy({ range, videoUrl, onComplete, onLeave }: StudyProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  // 시청 구간은 화면에 그리지 않아 상태가 아니라 ref에 쌓는다(나갈 때 완료 판정에만 쓴다).
  const watched = useRef<WatchedRange[]>([])
  const lastPosition = useRef(range.startSec)
  const state = useHeroStore()
  const [player, setPlayer] = useState<Player>({ kind: 'paused' })
  const [view, setView] = useState<View>({ kind: 'lines' })
  const [currentSec, setCurrentSec] = useState(range.startSec)

  const episode = range.episode
  const cues = cuesBetween(episode.id, range.startSec, range.endSec)
  const sentence = view.kind === 'sentence' ? cues.find((cue) => cue.id === view.cueId) : undefined
  const activeCue = cues.find((cue) => currentSec >= cue.startSec && currentSec < cue.endSec)
  const showReading = state.settings.showReading
  const showKorean = state.settings.showKorean
  const playing = player.kind === 'playing'
  const controlsShown = player.kind === 'paused' || (player.kind === 'playing' && player.controls === 'shown')

  function seekTo(seconds: number) {
    const video = videoRef.current
    const target = Math.min(range.endSec, Math.max(range.startSec, seconds))
    lastPosition.current = target
    setCurrentSec(target)
    if (video !== null) {
      video.currentTime = target
    }
  }

  // 영상 사건 → 플레이어 상태
  function handleLoadedMetadata() {
    seekTo(range.startSec)
  }
  function handlePlay() {
    setPlayer({ kind: 'playing', controls: 'hidden' })
  }
  function handlePause() {
    setPlayer({ kind: 'paused' })
  }
  function handleError() {
    setPlayer({ kind: 'failed' })
  }
  function handleTimeUpdate() {
    const video = videoRef.current
    if (video === null) {
      return
    }
    const position = video.currentTime
    watched.current = recordPlayback(watched.current, lastPosition.current, position)
    lastPosition.current = position
    // 03-4 구간 반복: 대사 끝에 닿으면 대사 처음으로.
    if (sentence !== undefined && position >= sentence.endSec) {
      seekTo(sentence.startSec)
      return
    }
    // 클립 끝에서 멈춘다.
    if (position >= range.endSec) {
      video.pause()
      seekTo(range.endSec)
      return
    }
    setCurrentSec(position)
  }

  // 누름 → 영상 요소
  function togglePlay() {
    const video = videoRef.current
    if (video === null) {
      return
    }
    if (!video.paused) {
      video.pause()
      return
    }
    // 클립 끝에서 다시 재생하면 처음부터.
    if (video.currentTime >= range.endSec) {
      seekTo(range.startSec)
    }
    // 재생 거절(곧바로 일시정지 등)은 오류가 아니다. 미디어 오류는 onError로 온다.
    void video.play().catch(ignorePlayRejection)
  }
  function toggleControls() {
    if (player.kind !== 'playing') {
      return
    }
    setPlayer({ kind: 'playing', controls: player.controls === 'shown' ? 'hidden' : 'shown' })
  }
  function retry() {
    setPlayer({ kind: 'paused' })
    videoRef.current?.load()
  }
  function step(direction: 'previous' | 'next') {
    if (direction === 'next') {
      const next = cues.find((cue) => cue.startSec > currentSec + 0.1)
      if (next !== undefined) {
        seekTo(next.startSec)
      }
      return
    }
    const earlier = cues.filter((cue) => cue.startSec < currentSec - RESTART_CUE_SEC)
    const previous = earlier[earlier.length - 1]
    seekTo(previous === undefined ? range.startSec : previous.startSec)
  }
  function seekRatio(ratio: number) {
    seekTo(range.startSec + ratio * (range.endSec - range.startSec))
  }

  // 보기 바꾸기
  function selectTab(value: string) {
    if (value === 'words' || value === 'memo') {
      setView({ kind: value })
      return
    }
    setView({ kind: 'lines' })
  }
  function selectCue(cueId: string) {
    const cue = cues.find((item) => item.id === cueId)
    if (cue === undefined) {
      return
    }
    setView({ kind: 'sentence', cueId })
    seekTo(cue.startSec)
  }
  function backToLines() {
    setView({ kind: 'lines' })
  }

  // 저장(E07 토글)
  function toggleSentence(cueId: string) {
    state.toggleSaved({ type: 'dialogue', itemId: cueId, animeId: episode.animeId, episodeId: episode.id })
  }
  function toggleWord(wordId: string) {
    state.toggleSaved({ type: 'word', itemId: wordId, animeId: episode.animeId, episodeId: episode.id })
  }
  function writeMemo(event: ChangeEvent<HTMLTextAreaElement>) {
    state.writeMemo(episode.id, event.target.value)
  }

  // 나가기: 완료 조건을 채웠으면 03-10, 아니면 보상 없이 목록으로(D03·E05).
  function exit() {
    videoRef.current?.pause()
    if (isVideoComplete(APP_CONFIG.videoCompletionRule, watched.current, range.startSec, range.endSec)) {
      onComplete()
      return
    }
    onLeave()
  }

  function cueCard(cue: Cue, active: boolean, onSelect?: (cueId: string) => void) {
    return (
      <DialogueCard
        key={cue.id}
        speaker={cue.speakerJa}
        japanese={cue.japanese}
        reading={showReading ? cue.reading : null}
        korean={showKorean ? cue.korean : null}
        active={active}
        saved={isSaved(state, 'dialogue', cue.id)}
        value={cue.id}
        onToggleSave={toggleSentence}
        onSelect={onSelect}
      />
    )
  }
  function wordCard(word: Word) {
    return (
      <WordCard
        key={word.id}
        japanese={word.japanese}
        reading={word.reading}
        korean={word.korean}
        saved={isSaved(state, 'word', word.id)}
        value={word.id}
        onToggle={toggleWord}
      />
    )
  }

  const rangeWords = findWords(cues.flatMap((cue) => cue.wordIds))
  const sentenceWords = sentence === undefined ? [] : findWords(sentence.wordIds)
  const memo = state.memos[episode.id] ?? ''
  // 오류면 오류 안내, 문장을 골랐으면 03-4 구간 반복, 아니면 03-3 조작부.
  let overlay = <FailedOverlay onRetry={retry} />
  if (player.kind !== 'failed' && sentence !== undefined) {
    overlay = (
      <LoopOverlay
        controlsShown={controlsShown}
        playing={playing}
        onTogglePlay={togglePlay}
        onToggleControls={toggleControls}
        elapsedSec={Math.max(0, currentSec - sentence.startSec)}
        lengthSec={sentence.endSec - sentence.startSec}
      />
    )
  }
  if (player.kind !== 'failed' && sentence === undefined) {
    overlay = (
      <LinesOverlay
        controlsShown={controlsShown}
        playing={playing}
        onTogglePlay={togglePlay}
        onToggleControls={toggleControls}
        timeLabel={`${formatClock(currentSec - range.startSec)} / ${formatClock(range.endSec - range.startSec)}`}
        progress={(currentSec - range.startSec) / (range.endSec - range.startSec)}
        canStepNext={cues.some((cue) => cue.startSec > currentSec + 0.1)}
        onStep={step}
        onSeek={seekRatio}
      />
    )
  }

  return (
    <div className="relative flex h-full flex-col bg-bg-base" data-screen={sentence === undefined ? '03-3' : '03-4'}>
      <header className="flex shrink-0 items-center justify-between px-lg pt-[54px] pb-xs">
        <BackButton onBack={exit} />
        <Chip>{episodeLabel(episode)}</Chip>
        <span aria-hidden className="size-11 shrink-0" />
      </header>

      <div className="relative h-[226px] w-full shrink-0 overflow-hidden bg-black">
        <video
          ref={videoRef}
          src={videoUrl}
          playsInline
          preload="metadata"
          className="absolute inset-0 size-full object-cover"
          onLoadedMetadata={handleLoadedMetadata}
          onPlay={handlePlay}
          onPause={handlePause}
          onError={handleError}
          onTimeUpdate={handleTimeUpdate}
        />
        {overlay}
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-[14px] overflow-y-auto px-[30px] pt-xs pb-[70px]">
        {sentence === undefined && <Tabs items={TAB_ITEMS} selected={view.kind} onSelect={selectTab} />}

        {view.kind === 'lines' && cues.length === 0 && <p className="text-body-m text-text-tertiary">이 구간의 자막을 준비 중이에요.</p>}
        {view.kind === 'lines' && cues.map((cue) => cueCard(cue, cue === activeCue, selectCue))}

        {view.kind === 'words' && <WordsHeader title="이 영상의 단어" count={rangeWords.length} />}
        {view.kind === 'words' && rangeWords.length === 0 && <p className="text-body-m text-text-tertiary">이 구간의 단어를 준비 중이에요.</p>}
        {view.kind === 'words' && rangeWords.map(wordCard)}

        {view.kind === 'memo' && (
          <label className="flex flex-col gap-xs">
            <textarea
              value={memo}
              maxLength={MEMO_MAX}
              onChange={writeMemo}
              rows={8}
              placeholder="이 영상에서 기억할 표현을 적어 두세요"
              className="w-full resize-none rounded-lg border border-border-default bg-bg-surface p-md text-body-m text-text-primary placeholder:text-text-tertiary focus:border-border-brand focus:outline-none"
            />
            <span className="self-end text-caption text-text-tertiary">
              {memo.length}/{MEMO_MAX}
            </span>
          </label>
        )}

        {sentence !== undefined && (
          <>
            <button type="button" onClick={backToLines} className="flex h-[52px] w-full shrink-0 items-center gap-[6px] border-b border-border-default text-text-brand">
              <span className="flex size-6 items-center justify-center">
                <MaskIcon src="/assets/icon/back.svg" width={8} height={14} />
              </span>
              <span className="text-label-l font-bold">돌아가기</span>
            </button>
            {cueCard(sentence, true)}
            <WordsHeader title="이 문장의 단어" count={sentenceWords.length} />
            {sentenceWords.length === 0 && <p className="text-body-m text-text-tertiary">이 문장의 핵심 단어가 아직 없어요.</p>}
            {sentenceWords.map(wordCard)}
          </>
        )}
      </div>

      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[70px] bg-gradient-to-b from-bg-base/0 to-bg-base" />
    </div>
  )
}

function ignorePlayRejection() {
  return undefined
}

type WordsHeaderProps = {
  title: string
  count: number
}

// Figma 9:2113: 제목 Title/S Medium · 오른쪽 'N개 · + 눌러 복습에 저장' Caption.
function WordsHeader({ title, count }: WordsHeaderProps) {
  return (
    <div className="flex items-center justify-between font-medium whitespace-nowrap">
      <h2 className="text-title-s text-text-primary">{title}</h2>
      <span className="text-caption text-text-secondary">{count}개 · + 눌러 복습에 저장</span>
    </div>
  )
}
