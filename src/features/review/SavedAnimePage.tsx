// 04-7 작품별 저장함. 회차별(저장한 회차만) 또는 종류별(단어/대사)로 묶어 개수를 보이고 04-8로 들어간다. 아래 버튼은 작품 전체 복습.
// 기준: 명세 03.4 04-7(작품별 저장 개수 및 회차 목록, 저장 없음 안내, 정렬과 필터 상태 유지), Figma node 9-2585.
// 보기 방식은 주소(?view=type)에 둬서 04-8에서 돌아와도 유지된다.
// Figma와 다른 곳: 시즌 칩 '1기 ▼'는 시즌이 하나뿐이라 고르는 목록 없이 표시만(▼ 없음). 명대사(회차 정보 없음)는 '명대사' 행으로 묶는다.

import { useNavigate, useParams, useSearchParams } from 'react-router'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/Card'
import { Chip } from '@/components/ui/Chip'
import { Screen } from '@/components/ui/Screen'
import { EPISODES, findAnime } from '@/data/content'
import { PATHS, reviewPracticePath, savedAnimePath, savedEpisodePath } from '@/lib/paths'
import { useHeroStore } from '@/lib/store'
import { ALL_EPISODES, NO_EPISODE, itemsInScope, typeCountLabel } from './savedScope'

type View = 'episode' | 'type'

type GroupRow = {
  // 04-8 경로의 회차 칸과 종류 필터.
  episodeParam: string
  type: string
  badge: string
  title: string
  subtitle: string
  count: number
}

type RowProps = {
  row: GroupRow
  onSelect: (row: GroupRow) => void
}

// Figma 9:2608 — 52px 회차 배지 · 제목(Title/S) · 단어/대사 수 · 'N개 ›'.
function GroupRowButton({ row, onSelect }: RowProps) {
  function handleClick() {
    onSelect(row)
  }
  return (
    <button type="button" onClick={handleClick} className="flex w-full items-center gap-md rounded-lg border border-border-default bg-bg-surface p-md text-left">
      <span className="flex size-[52px] shrink-0 items-center justify-center rounded-[14px] bg-bg-brand-subtle text-label-m font-bold whitespace-nowrap text-text-primary">
        {row.badge}
      </span>
      <span className="flex min-w-0 flex-1 flex-col font-medium whitespace-nowrap">
        <span className="truncate text-title-s text-text-primary">{row.title}</span>
        <span className="text-caption text-text-secondary">{row.subtitle}</span>
      </span>
      <span className="text-label-m font-bold whitespace-pre text-text-brand">{`${row.count}개  ›`}</span>
    </button>
  )
}

export function SavedAnimePage() {
  const navigate = useNavigate()
  const { animeId = '' } = useParams()
  const [searchParams] = useSearchParams()
  const view: View = searchParams.get('view') === 'type' ? 'type' : 'episode'
  const anime = findAnime(animeId)
  const allSaved = useHeroStore((store) => store.saved)
  const saved = itemsInScope(allSaved, animeId, ALL_EPISODES, 'all')

  function handleBack() {
    navigate(PATHS.review)
  }
  function selectView(next: string) {
    navigate(savedAnimePath(animeId, next === 'type' ? 'type' : 'episode'), { replace: true })
  }
  function openGroup(row: GroupRow) {
    navigate(savedEpisodePath(animeId, row.episodeParam, row.type))
  }
  function practiceAll() {
    navigate(reviewPracticePath(animeId, null, 'all'))
  }

  const rows: GroupRow[] = []
  if (view === 'episode') {
    for (const episode of EPISODES.filter((candidate) => candidate.animeId === animeId)) {
      const items = itemsInScope(saved, animeId, episode.id, 'all')
      if (items.length > 0) {
        rows.push({
          episodeParam: episode.id,
          type: 'all',
          badge: `${episode.number}화`,
          title: `${episode.season}기 ${episode.number}화 · ${episode.title}`,
          subtitle: typeCountLabel(items),
          count: items.length,
        })
      }
    }
    const quotes = itemsInScope(saved, animeId, NO_EPISODE, 'all')
    if (quotes.length > 0) {
      rows.push({ episodeParam: NO_EPISODE, type: 'all', badge: '명대사', title: '명대사', subtitle: typeCountLabel(quotes), count: quotes.length })
    }
  } else {
    const words = itemsInScope(saved, animeId, ALL_EPISODES, 'word')
    const sentences = itemsInScope(saved, animeId, ALL_EPISODES, 'dialogue')
    if (words.length > 0) {
      rows.push({ episodeParam: ALL_EPISODES, type: 'word', badge: '단어', title: '단어', subtitle: '저장한 단어', count: words.length })
    }
    if (sentences.length > 0) {
      rows.push({ episodeParam: ALL_EPISODES, type: 'dialogue', badge: '대사', title: '대사', subtitle: '저장한 명대사·영상 대사', count: sentences.length })
    }
  }

  return (
    <Screen
      screenId="04-7"
      title={`${anime?.titleKo ?? ''} 저장함`}
      titleSize="m"
      onBack={handleBack}
      footer={
        <Button block disabled={saved.length === 0} onClick={practiceAll}>
          {`${anime?.titleKo ?? ''} 전체 복습하기`}
        </Button>
      }
    >
      <div className="flex flex-col gap-sm">
        <p className="text-body-m text-text-secondary">{view === 'episode' ? '저장한 항목은 회차별로 자동 정리돼요.' : '저장한 항목은 종류별로 자동 정리돼요.'}</p>
        <div className="flex gap-xs">
          <Chip selected={view === 'episode'} value="episode" onSelect={selectView}>
            회차별
          </Chip>
          <Chip selected={view === 'type'} value="type" onSelect={selectView}>
            종류별
          </Chip>
          <Chip>1기</Chip>
        </div>
        {saved.length === 0 && <EmptyState message="이 작품에서 저장한 표현이 없어요" />}
        {rows.map((row) => (
          <GroupRowButton key={`${row.episodeParam}:${row.type}`} row={row} onSelect={openGroup} />
        ))}
        {view === 'episode' && saved.length > 0 && <p className="text-center text-caption font-medium text-text-secondary">저장한 회차만 표시됩니다.</p>}
      </div>
    </Screen>
  )
}
