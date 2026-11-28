// 03-5 명대사 목록. 캐릭터·시즌 필터, 대사 선택 → 03-8(토큰 있음)/03-9(토큰 0). 필터 결과 0건이면 안내.
// 기준: 명세 03.3 03-5, Figma node 9-2139(body 위 4px·좌우 30px·사이 14px, quote-card 썸네일 77px).
// Figma와 다른 곳: 부제는 고른 필터를 따른다(전체 → '주술회전 명대사 · N개', 캐릭터 → '고죠 사토루의 명대사 · N개').
// Figma는 '전체'를 고른 채 '고죠 사토루의 명대사 · 10개'라 필터와 맞지 않는다.

import { useState } from 'react'
import { useNavigate } from 'react-router'
import { EmptyState } from '@/components/ui/Card'
import { Chip } from '@/components/ui/Chip'
import { FallbackImage } from '@/components/ui/FallbackImage'
import { Screen } from '@/components/ui/Screen'
import { DIALOGUES, characterName, findAnime, findCharacter, type Dialogue } from '@/data/content'
import { PATHS } from '@/lib/paths'
import { useHeroStore } from '@/lib/store'
import { TokenBadge } from '@/components/ui/TokenBadge'
import { useStartLearning } from './useStartLearning'

// 필터 상태 전이:
// | 지금 상태 | 사건            | 다음 상태          |
// | 아무 필터 | '전체' 칩       | all                |
// | 아무 필터 | 캐릭터 칩       | character          |
// | 아무 필터 | 'N기' 칩        | season(N)          |
type Filter = { kind: 'all' } | { kind: 'character' } | { kind: 'season'; season: number }

const ALL = 'all'
const CHARACTER = 'character'

function matches(dialogue: Dialogue, filter: Filter, characterId: string): boolean {
  if (filter.kind === 'character') {
    return dialogue.speakerCharacterId === characterId
  }
  if (filter.kind === 'season') {
    return dialogue.season === filter.season
  }
  return true
}

function seasonsOf(dialogues: Dialogue[]): number[] {
  const seasons: number[] = []
  for (const dialogue of dialogues) {
    if (!seasons.includes(dialogue.season)) {
      seasons.push(dialogue.season)
    }
  }
  return seasons.sort()
}

export function ScriptListPage() {
  const navigate = useNavigate()
  const user = useHeroStore((store) => store.user)
  const [filter, setFilter] = useState<Filter>({ kind: 'all' })
  const { request, modal } = useStartLearning()

  const animeId = user?.selectedAnimeId ?? ''
  const characterId = user?.selectedCharacterId ?? ''
  const animeDialogues = DIALOGUES.filter((dialogue) => dialogue.animeId === animeId)
  const dialogues = animeDialogues.filter((dialogue) => matches(dialogue, filter, characterId))

  let scope = `${findAnime(animeId)?.titleKo ?? ''} 명대사`
  if (filter.kind === 'character') {
    scope = `${characterName(characterId)}의 명대사`
  }
  if (filter.kind === 'season') {
    scope = `${filter.season}기 명대사`
  }

  function handleBack() {
    navigate(PATHS.learn)
  }
  function selectFilter(value: string) {
    if (value === ALL) {
      setFilter({ kind: 'all' })
      return
    }
    if (value === CHARACTER) {
      setFilter({ kind: 'character' })
      return
    }
    setFilter({ kind: 'season', season: Number(value) })
  }
  function selectDialogue(dialogueId: string) {
    request({ contentType: 'SCRIPT', contentId: dialogueId })
  }

  return (
    <Screen screenId="03-5" title="명대사 학습" onBack={handleBack}>
      <div className="flex flex-col gap-[14px]">
        <p className="text-body-m text-text-secondary">
          {scope} · {dialogues.length}개
        </p>
        {/* Figma 9:2158·15:2662: 칩 묶음(사이 8px) 바로 오른쪽 끝에 토큰 알약 */}
        <div className="flex items-center">
          <div className="flex gap-xs">
            <Chip selected={filter.kind === 'all'} value={ALL} onSelect={selectFilter}>
              전체
            </Chip>
            <Chip selected={filter.kind === 'character'} value={CHARACTER} onSelect={selectFilter}>
              {characterName(characterId)}
            </Chip>
            {seasonsOf(animeDialogues).map((season) => (
              <Chip key={season} selected={filter.kind === 'season' && filter.season === season} value={String(season)} onSelect={selectFilter}>
                {season}기
              </Chip>
            ))}
          </div>
          <TokenBadge label="토큰 1개 / 대사" className="ml-auto" />
        </div>
        {dialogues.length === 0 && <EmptyState message="이 조건의 명대사가 아직 없어요" />}
        {dialogues.map((dialogue) => (
          <QuoteCard key={dialogue.id} dialogue={dialogue} onSelect={selectDialogue} />
        ))}
      </div>
      {modal}
    </Screen>
  )
}

type QuoteCardProps = {
  dialogue: Dialogue
  onSelect: (dialogueId: string) => void
}

function QuoteCard({ dialogue, onSelect }: QuoteCardProps) {
  function handleClick() {
    onSelect(dialogue.id)
  }
  const initial = findCharacter(dialogue.speakerCharacterId)?.nameJa.slice(0, 1) ?? ''
  const fallback = (
    <span className="flex size-[77px] shrink-0 items-center justify-center rounded-lg bg-gradient-to-r from-quote-from to-quote-to font-jp text-title-l font-bold text-text-on-brand">
      {initial}
    </span>
  )
  return (
    <button type="button" onClick={handleClick} className="flex w-full items-center gap-md rounded-lg border border-border-default bg-bg-surface p-sm text-left">
      <FallbackImage src={dialogue.thumbnailImage} alt="" className="size-[77px] shrink-0 rounded-lg object-cover" fallback={fallback} />
      <span className="flex min-w-0 flex-1 flex-col gap-2xs">
        <span className="text-title-s font-medium text-text-primary">{dialogue.korean}</span>
        <span className="font-jp text-jp-reading text-text-secondary">{dialogue.japanese}</span>
      </span>
      <span aria-hidden className="text-title-m font-bold text-text-tertiary">
        ›
      </span>
    </button>
  )
}
