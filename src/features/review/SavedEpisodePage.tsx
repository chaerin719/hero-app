// 04-8 회차별 저장함. 단어/대사 저장 항목 조회 · 별로 저장 해제 · 아래 버튼으로 이 저장함 복습. 학습 완료 기록은 지우지 않는다.
// 기준: 명세 03.4 04-8(삭제 후 빈 목록 갱신), E07, QA Q12, Figma node 9-2641.
// 회차 칸: 회차 id · 'etc'(명대사) · 'all'(04-7 종류별에서 들어온 작품 전체). 종류 필터는 주소(?type=)에 둔다.
// Figma와 다른 곳: '전체 ▼' 드롭다운 대신 전체/단어/대사 칩(고를 것이 셋뿐).

import { useNavigate, useParams, useSearchParams } from 'react-router'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/Card'
import { Chip } from '@/components/ui/Chip'
import { Screen } from '@/components/ui/Screen'
import { episodeLabel, findAnime, findEpisode } from '@/data/content'
import { reviewItemKey } from '@/domain/review'
import { reviewPracticePath, savedAnimePath, savedEpisodePath } from '@/lib/paths'
import { useHeroStore } from '@/lib/store'
import { SavedItemRow } from './SavedItemRow'
import { ALL_EPISODES, NO_EPISODE, TYPE_FILTERS, itemsInScope, savedRows, toTypeFilter } from './savedScope'

type Scope = { title: string; subtitle: string; ctaLabel: string }

function scopeOf(animeTitle: string, episodeParam: string): Scope {
  if (episodeParam === ALL_EPISODES) {
    return { title: `${animeTitle} 저장함`, subtitle: `${animeTitle} · 전체 회차`, ctaLabel: '저장 항목 복습하기' }
  }
  if (episodeParam === NO_EPISODE) {
    return { title: '명대사 저장함', subtitle: `${animeTitle} · 명대사`, ctaLabel: '명대사 저장 항목 복습하기' }
  }
  const episode = findEpisode(episodeParam)
  if (episode === undefined) {
    return { title: '저장함', subtitle: animeTitle, ctaLabel: '저장 항목 복습하기' }
  }
  const label = episodeLabel(episode)
  return { title: `${label} 저장함`, subtitle: `${animeTitle} · ${episode.title}`, ctaLabel: `${label} 저장 항목 복습하기` }
}

export function SavedEpisodePage() {
  const navigate = useNavigate()
  const { animeId = '', episodeId = '' } = useParams()
  const [searchParams] = useSearchParams()
  const type = toTypeFilter(searchParams.get('type'))
  const allSaved = useHeroStore((store) => store.saved)
  const toggleSaved = useHeroStore((store) => store.toggleSaved)
  const items = itemsInScope(allSaved, animeId, episodeId, type)
  const rows = savedRows(items, reviewItemKey)
  const scope = scopeOf(findAnime(animeId)?.titleKo ?? '', episodeId)

  // 작품 전체 칸은 04-7 '종류별'에서만 들어오므로 그 보기로 돌아간다.
  function handleBack() {
    navigate(savedAnimePath(animeId, episodeId === ALL_EPISODES ? 'type' : 'episode'))
  }
  function selectType(next: string) {
    navigate(savedEpisodePath(animeId, episodeId, next), { replace: true })
  }
  function unsave(itemKey: string) {
    const item = items.find((candidate) => reviewItemKey(candidate) === itemKey)
    if (item !== undefined) {
      toggleSaved({ type: item.type, itemId: item.itemId, animeId: item.animeId, episodeId: item.episodeId })
    }
  }
  function practice() {
    navigate(reviewPracticePath(animeId, episodeId, type))
  }

  return (
    <Screen
      screenId="04-8"
      title={scope.title}
      titleSize="m"
      onBack={handleBack}
      footer={
        <Button block disabled={items.length === 0} onClick={practice}>
          {scope.ctaLabel}
        </Button>
      }
    >
      <div className="flex flex-col gap-sm">
        <p className="text-body-m text-text-secondary">{scope.subtitle}</p>
        <div className="flex gap-xs">
          {TYPE_FILTERS.map((filter) => (
            <Chip key={filter.value} selected={type === filter.value} value={filter.value} onSelect={selectType}>
              {filter.label}
            </Chip>
          ))}
        </div>
        {items.length === 0 && <EmptyState message="저장한 표현이 없어요" />}
        {rows.map((row) => (
          <SavedItemRow key={row.key} row={row} saved withSource={false} onToggleSave={unsave} />
        ))}
      </div>
    </Screen>
  )
}
