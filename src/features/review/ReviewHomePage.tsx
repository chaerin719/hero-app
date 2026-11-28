// 04-1 복습 홈. 오늘의 복습 카드(04-2 진입 · 바로 시작) · 작품별 저장함(04-7) · 최근 저장.
// 기준: 명세 03.4 04-1(저장 0개면 학습하기 유도, 복습 완료 시 오늘 완료 상태), D05, Figma node 9-2344.
// Figma와 다른 곳: 번호 표시(entry-marker 1·2)는 화면 설명용이라 그리지 않는다. 작품 카드는 저장한 작품만(나루토는 출시 예정이라 저장이 없다).
// 첫 작품 카드의 선택 테두리도 entry-marker 강조라 모든 카드를 기본 테두리로 둔다. 최근 저장은 3개.

import { useNavigate } from 'react-router'
import { FallbackImage } from '@/components/ui/FallbackImage'
import { ANIME } from '@/data/content'
import { reviewItemKey, todayReviewRun } from '@/domain/review'
import { isSaved } from '@/domain/saved'
import type { SavedItem } from '@/domain/state'
import { PATHS, reviewTodayPlayPath, savedAnimePath } from '@/lib/paths'
import { todayReviewCount } from '@/lib/selectors'
import { useHeroStore } from '@/lib/store'
import { useNow } from '@/lib/useNow'
import { SavedItemRow } from './SavedItemRow'
import { savedRows, typeCountLabel } from './savedScope'

const RECENT_COUNT = 3

// 오늘의 복습 카드 상태. 고정 전(없음)은 저장 수로 '시작 전'.
type TodayStatus = 'empty' | 'ready' | 'inProgress' | 'completed'

const START_LABEL: Record<TodayStatus, string> = {
  empty: '학습하기',
  ready: '복습 시작',
  inProgress: '이어서',
  completed: '다시 복습',
}

function newestFirst(saved: SavedItem[]): SavedItem[] {
  return [...saved].sort((left, right) => right.savedAt.localeCompare(left.savedAt))
}

type AnimeCardProps = {
  animeId: string
  title: string
  image: string | null
  items: SavedItem[]
  onSelect: (animeId: string) => void
}

// Figma 9:2378 — 높이 126px, 그림(01-2와 같은 구운 파일) 위에 오른쪽 정렬 정보와 '14개 ›'.
function AnimeCard({ animeId, title, image, items, onSelect }: AnimeCardProps) {
  function handleClick() {
    onSelect(animeId)
  }
  return (
    <button
      type="button"
      onClick={handleClick}
      className="relative flex h-[126px] w-full shrink-0 items-center justify-end gap-lg overflow-hidden rounded-xl border border-border-default bg-bg-surface p-md text-left"
    >
      <FallbackImage src={image} alt="" className="pointer-events-none absolute inset-0 size-full object-cover" fallback={null} />
      <span className="relative flex flex-col gap-[2px] whitespace-nowrap">
        <span className="text-title-m font-bold text-text-primary">{title}</span>
        <span className="text-caption font-medium text-text-tertiary">{typeCountLabel(items)}</span>
      </span>
      <span className="relative text-label-m font-bold whitespace-pre text-text-brand">{`${items.length}개  ›`}</span>
    </button>
  )
}

export function ReviewHomePage() {
  const navigate = useNavigate()
  const now = useNow()
  const state = useHeroStore()
  const restartTodayReview = useHeroStore((store) => store.restartTodayReview)
  const saved = state.saved
  const run = todayReviewRun(state, now)
  const count = todayReviewCount(state, now)

  let status: TodayStatus = 'ready'
  if (run === null && count === 0) {
    status = 'empty'
  } else if (run !== null && run.status === 'completed') {
    status = 'completed'
  } else if (run !== null && run.completedKeys.length > 0) {
    status = 'inProgress'
  }

  function openList() {
    navigate(PATHS.reviewToday)
  }
  function start() {
    if (status === 'empty') {
      navigate(PATHS.learn)
      return
    }
    if (status === 'completed') {
      restartTodayReview()
    }
    navigate(reviewTodayPlayPath())
  }
  function openAnime(animeId: string) {
    navigate(savedAnimePath(animeId))
  }

  const animeWithSaves = ANIME.filter((anime) => saved.some((item) => item.animeId === anime.id))
  const recent = savedRows(newestFirst(saved).slice(0, RECENT_COUNT), reviewItemKey)

  return (
    <div className="h-full overflow-y-auto bg-bg-base px-[30px] pt-[76px] pb-xl" data-screen="04-1">
      <div className="flex flex-col gap-[14px]">
        <div className="flex flex-col gap-2xs">
          <h1 className="text-title-l font-bold text-text-primary">복습하기</h1>
          <p className="text-body-m text-text-secondary">저장하면 작품·회차·종류가 자동으로 정리돼요.</p>
        </div>

        <div className="relative flex items-center gap-md rounded-xl bg-gradient-to-r from-review-card-from to-review-card-to p-lg">
          <button type="button" aria-label="오늘의 복습 목록" onClick={openList} className="absolute inset-0 rounded-xl" />
          <div className="pointer-events-none relative flex min-w-0 flex-1 flex-col font-bold whitespace-nowrap text-text-on-brand">
            <span className="text-label-m">{status === 'completed' ? '오늘의 복습 완료' : '오늘의 복습'}</span>
            <span className="text-display">{status === 'completed' ? `${count}개 ✓` : `${count}개`}</span>
          </div>
          <button
            type="button"
            onClick={start}
            className="relative flex h-[52px] w-[120px] shrink-0 items-center justify-center rounded-lg border-[1.5px] border-border-brand bg-bg-surface-raised text-label-l font-bold text-text-brand"
          >
            {START_LABEL[status]}
          </button>
        </div>
        {status === 'empty' && <p className="-mt-[6px] text-body-m text-text-tertiary">학습하며 마음에 드는 문장과 단어를 저장해 보세요.</p>}

        <div className="flex items-center justify-between whitespace-nowrap">
          <h2 className="text-title-s font-medium text-text-primary">작품별 저장함</h2>
          <span className="text-caption font-medium text-text-secondary">자동 분류</span>
        </div>
        {animeWithSaves.length === 0 && <p className="text-body-m text-text-tertiary">아직 저장한 표현이 없어요.</p>}
        {animeWithSaves.map((anime) => (
          <AnimeCard
            key={anime.id}
            animeId={anime.id}
            title={anime.titleKo}
            image={anime.coverImage}
            items={saved.filter((item) => item.animeId === anime.id)}
            onSelect={openAnime}
          />
        ))}

        {recent.length > 0 && (
          <>
            <h2 className="text-title-s font-medium text-text-primary">최근 저장</h2>
            {recent.map((row) => (
              <SavedItemRow key={row.key} row={row} saved={isSaved(state, row.item.type, row.item.itemId)} withSource />
            ))}
          </>
        )}
      </div>
    </div>
  )
}
