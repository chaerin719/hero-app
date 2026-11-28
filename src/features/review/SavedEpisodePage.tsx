// 04-8 회차별 저장함. 단어/대사 저장 항목 조회와 저장 해제. 학습 완료 기록은 지우지 않는다.
// 기준: 명세 03.4 04-8, E07, QA Q12, Figma node 9-2641.

import { useNavigate, useParams } from 'react-router'
import { EmptyState } from '@/components/ui/Card'
import { Screen } from '@/components/ui/Screen'
import { findSentence, findWord } from '@/data/content'
import type { SavedItem } from '@/domain/state'
import { savedAnimePath } from '@/lib/paths'
import { useHeroStore } from '@/lib/store'
import { NO_EPISODE } from './SavedAnimePage'

type RowProps = {
  item: SavedItem
  onRemove: (item: SavedItem) => void
}

function SavedRow({ item, onRemove }: RowProps) {
  const text = item.type === 'word' ? findWord(item.itemId) : findSentence(item.itemId)
  function handleRemove() {
    onRemove(item)
  }
  return (
    <li className="flex items-center justify-between gap-sm rounded-lg bg-bg-surface p-sm">
      <span className="flex-1">
        <span className="block font-jp text-jp-body">{text?.japanese ?? '자료 없음'}</span>
        <span className="block text-body-m text-text-tertiary">{text?.korean}</span>
      </span>
      <button type="button" onClick={handleRemove} className="min-h-11 px-sm text-label-m text-text-error">
        해제
      </button>
    </li>
  )
}

export function SavedEpisodePage() {
  const navigate = useNavigate()
  const { animeId = '', episodeId = '' } = useParams()
  const episodeKey = episodeId === NO_EPISODE ? null : episodeId
  const allSaved = useHeroStore((store) => store.saved)
  const toggleSaved = useHeroStore((store) => store.toggleSaved)
  const items = allSaved.filter((item) => item.animeId === animeId && item.episodeId === episodeKey)

  function handleBack() {
    navigate(savedAnimePath(animeId))
  }
  function remove(item: SavedItem) {
    toggleSaved({ type: item.type, itemId: item.itemId, animeId: item.animeId, episodeId: item.episodeId })
  }

  return (
    <Screen screenId="04-8" title="저장한 표현" onBack={handleBack}>
      {items.length === 0 && <EmptyState message="저장한 표현이 없어요" />}
      <ul className="flex flex-col gap-xs">
        {items.map((item) => (
          <SavedRow key={`${item.type}:${item.itemId}`} item={item} onRemove={remove} />
        ))}
      </ul>
    </Screen>
  )
}
