// 04-7 작품별 저장함. 작품의 회차별 저장 개수 → 회차별 저장함(04-8).
// 기준: 명세 03.4 04-7, Figma node 9-2585.
// TODO(5-4): 정렬·필터 상태 유지.

import { useNavigate, useParams } from 'react-router'
import { EmptyState, ListRow } from '@/components/ui/Card'
import { Screen } from '@/components/ui/Screen'
import { ANIME, EPISODES } from '@/data/content'
import type { SavedItem } from '@/domain/state'
import { PATHS, savedEpisodePath } from '@/lib/paths'
import { useHeroStore } from '@/lib/store'

// 회차 정보가 없는 저장 항목(명대사 등)을 모으는 칸.
export const NO_EPISODE = 'etc'

function countByEpisode(saved: SavedItem[], episodeId: string | null): number {
  return saved.filter((item) => item.episodeId === episodeId).length
}

export function SavedAnimePage() {
  const navigate = useNavigate()
  const { animeId = '' } = useParams()
  const anime = ANIME.find((item) => item.id === animeId)
  const allSaved = useHeroStore((store) => store.saved)
  const saved = allSaved.filter((item) => item.animeId === animeId)

  function handleBack() {
    navigate(PATHS.review)
  }
  function openEpisode(episodeId: string) {
    navigate(savedEpisodePath(animeId, episodeId))
  }

  const episodes = EPISODES.filter((episode) => episode.animeId === animeId)
  const withoutEpisode = countByEpisode(saved, null)

  return (
    <Screen screenId="04-7" title={anime?.titleKo ?? '저장함'} onBack={handleBack}>
      {saved.length === 0 && <EmptyState message="이 작품에서 저장한 표현이 없어요" />}
      <div className="flex flex-col gap-sm">
        {episodes.map((episode) => (
          <ListRow
            key={episode.id}
            value={episode.id}
            title={`${episode.number}화 ${episode.title}`}
            subtitle={`저장 ${countByEpisode(saved, episode.id)}개`}
            onSelect={openEpisode}
            trailing="›"
          />
        ))}
        {withoutEpisode > 0 && <ListRow value={NO_EPISODE} title="명대사" subtitle={`저장 ${withoutEpisode}개`} onSelect={openEpisode} trailing="›" />}
      </div>
    </Screen>
  )
}
