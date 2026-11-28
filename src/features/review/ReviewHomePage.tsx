// 04-1 복습 홈. 오늘의 복습(04-2)과 작품별 저장함(04-7) 진입, 저장 항목 수 표시.
// 기준: 명세 03.4 04-1(저장 0개면 학습하기 유도), Figma node 9-2344.
// TODO(5-4): 오늘 완료 상태 표시(ReviewRun).

import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/Button'
import { EmptyState, ListRow } from '@/components/ui/Card'
import { Screen } from '@/components/ui/Screen'
import { ANIME } from '@/data/content'
import { REVIEW_MAX_ITEMS } from '@/domain/review'
import type { SavedItem } from '@/domain/state'
import { PATHS, savedAnimePath } from '@/lib/paths'
import { useHeroStore } from '@/lib/store'

function countByAnime(saved: SavedItem[], animeId: string): number {
  return saved.filter((item) => item.animeId === animeId).length
}

export function ReviewHomePage() {
  const navigate = useNavigate()
  const saved = useHeroStore((store) => store.saved)

  function openToday() {
    navigate(PATHS.reviewToday)
  }
  function openLearn() {
    navigate(PATHS.learn)
  }
  function openAnime(animeId: string) {
    navigate(savedAnimePath(animeId))
  }

  if (saved.length === 0) {
    return (
      <Screen screenId="04-1" title="복습하기">
        <EmptyState
          message="아직 저장한 표현이 없어요. 학습하며 마음에 드는 문장과 단어를 저장해 보세요."
          action={<Button onClick={openLearn}>학습하러 가기</Button>}
        />
      </Screen>
    )
  }

  const todayCount = Math.min(saved.length, REVIEW_MAX_ITEMS)
  return (
    <Screen screenId="04-1" title="복습하기">
      <ListRow title="오늘의 복습" subtitle={`${todayCount}개 · 완료하면 +30° +30°`} onSelect={openToday} trailing="›" />
      <h2 className="mt-xl mb-xs text-label-l font-bold">작품별 저장함</h2>
      <div className="flex flex-col gap-sm">
        {ANIME.filter((anime) => anime.active).map((anime) => (
          <ListRow
            key={anime.id}
            value={anime.id}
            title={anime.titleKo}
            subtitle={`저장 ${countByAnime(saved, anime.id)}개`}
            onSelect={openAnime}
            trailing="›"
          />
        ))}
      </div>
    </Screen>
  )
}
