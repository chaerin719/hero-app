// 03-3 영상 대사 · 03-4 영상 문장/단어(같은 화면의 탭 상태). 재생, 대사 선택, 문장·단어 저장.
// 기준: 명세 03.3 03-3·03-4, Figma node 9-2034·9-2081, architecture-decisions E3(public/media 로컬 파일).
// 완료 규칙은 APP_CONFIG.videoCompletionRule. 기본 'onExit' = 화면에서 나가면 완료(plan.md 3절).
// TODO(5-2): 'watch90' 판정(고유 재생 구간 누적), 구간 반복, 단어장·메모장 영역, 자막 교정본.

import { useRef, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Screen } from '@/components/ui/Screen'
import { cuesOf, findClip, findEpisode, findWord, type Cue } from '@/data/content'
import type { ContentType } from '@/domain/state'
import { isSaved } from '@/domain/saved'
import { useHeroStore } from '@/lib/store'
import { SaveButton } from './SaveButton'

type Props = {
  contentType: ContentType
  contentId: string
  onExit: () => void
}

type Tab = { kind: 'lines' } | { kind: 'sentence'; cue: Cue }

type Range = {
  episodeId: string
  title: string
  startSec: number
  endSec: number | null
}

function rangeOf(contentType: ContentType, contentId: string): Range | null {
  if (contentType === 'CLIP') {
    const clip = findClip(contentId)
    if (clip === undefined) {
      return null
    }
    return { episodeId: clip.episodeId, title: clip.title, startSec: clip.startSec, endSec: clip.endSec }
  }
  const episode = findEpisode(contentId)
  if (episode === undefined) {
    return null
  }
  return { episodeId: episode.id, title: `${episode.number}화 전체`, startSec: 0, endSec: null }
}

type CueRowProps = {
  cue: Cue
  onSelect: (cue: Cue) => void
}

function CueRow({ cue, onSelect }: CueRowProps) {
  function handleClick() {
    onSelect(cue)
  }
  return (
    <button type="button" onClick={handleClick} className="w-full rounded-lg bg-bg-surface p-sm text-left">
      <span className="block font-jp text-jp-body">{cue.japanese}</span>
      <span className="block text-body-m text-text-tertiary">{cue.korean}</span>
    </button>
  )
}

export function VideoSession({ contentType, contentId, onExit }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const state = useHeroStore()
  const [tab, setTab] = useState<Tab>({ kind: 'lines' })
  const range = rangeOf(contentType, contentId)
  const episode = range === null ? undefined : findEpisode(range.episodeId)

  if (range === null || episode === undefined || episode.videoUrl === null) {
    return (
      <Screen screenId="03-3" title="영상" onBack={onExit}>
        <p className="text-body-m text-text-error">영상을 불러올 수 없어요.</p>
      </Screen>
    )
  }

  const end = range.endSec
  const cues = cuesOf(range.episodeId).filter((cue) => cue.startSec >= range.startSec && (end === null || cue.startSec < end))
  const fragment = end === null ? `#t=${range.startSec}` : `#t=${range.startSec},${end}`
  const animeId = episode.animeId
  const episodeId = episode.id

  function selectCue(cue: Cue) {
    setTab({ kind: 'sentence', cue })
    const video = videoRef.current
    if (video !== null) {
      video.currentTime = cue.startSec
    }
  }
  function showLines() {
    setTab({ kind: 'lines' })
  }
  function toggleSentence(cueId: string) {
    state.toggleSaved({ type: 'dialogue', itemId: cueId, animeId, episodeId })
  }
  function toggleWord(wordId: string) {
    state.toggleSaved({ type: 'word', itemId: wordId, animeId, episodeId })
  }

  const screenId = tab.kind === 'lines' ? '03-3' : '03-4'
  return (
    <Screen screenId={screenId} title={range.title} onBack={onExit}>
      <video ref={videoRef} src={`${episode.videoUrl}${fragment}`} controls playsInline className="aspect-video w-full rounded-lg bg-black" />
      <div className="mt-md flex gap-xs" role="tablist">
        <button type="button" role="tab" aria-selected={tab.kind === 'lines'} onClick={showLines} className="rounded-full px-md py-xs text-label-m aria-selected:bg-bg-brand aria-selected:text-text-on-brand">
          대사
        </button>
        <button type="button" role="tab" aria-selected={tab.kind === 'sentence'} disabled={tab.kind !== 'sentence'} className="rounded-full px-md py-xs text-label-m aria-selected:bg-bg-brand aria-selected:text-text-on-brand">
          문장·단어
        </button>
      </div>

      {tab.kind === 'lines' && (
        <div className="mt-sm flex flex-col gap-xs">
          {cues.length === 0 && <p className="text-body-m text-text-tertiary">이 구간의 자막을 준비 중이에요.</p>}
          {cues.map((cue) => (
            <CueRow key={cue.id} cue={cue} onSelect={selectCue} />
          ))}
        </div>
      )}

      {tab.kind === 'sentence' && (
        <div className="mt-sm rounded-lg bg-bg-surface p-md">
          <p className="font-jp text-jp-line">{tab.cue.japanese}</p>
          <p className="font-jp text-jp-reading text-text-tertiary">{tab.cue.reading}</p>
          <p className="mt-xs text-body-l">{tab.cue.korean}</p>
          <div className="mt-sm">
            <SaveButton label="문장" value={tab.cue.id} saved={isSaved(state, 'dialogue', tab.cue.id)} onToggle={toggleSentence} />
          </div>
          {tab.cue.wordIds.length === 0 && <p className="mt-sm text-body-m text-text-tertiary">이 문장의 핵심 단어가 아직 없어요.</p>}
          <ul className="mt-sm flex flex-col gap-xs">
            {tab.cue.wordIds.map((wordId) => (
              <li key={wordId} className="flex items-center justify-between">
                <span>
                  <span className="font-jp text-jp-body">{findWord(wordId)?.japanese}</span>
                  <span className="ml-xs text-body-m text-text-tertiary">{findWord(wordId)?.korean}</span>
                </span>
                <SaveButton label="단어" value={wordId} saved={isSaved(state, 'word', wordId)} onToggle={toggleWord} />
              </li>
            ))}
          </ul>
        </div>
      )}

      <Button block className="mt-xl" onClick={onExit}>
        학습 마치기
      </Button>
    </Screen>
  )
}
