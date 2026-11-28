// 04-2 오늘의 복습 리스트. 들어올 때 오늘 대상을 고정하고(D05), 대상·완료 상태를 보인다. 항목을 누르면 그 카드부터.
// 기준: 명세 03.4 04-2(10개 미만 D05, 도중 종료 시 진행 복원), Q13, Figma node 9-2398.
// Figma와 다른 곳: 작품 칩은 오늘 대상에 있는 작품만(나루토는 저장이 없다), 칩은 목록 보기만 거른다(복습은 오늘 대상 전체).
// 끝낸 항목은 메타 줄 뒤에 '· 완료'. 아래 버튼은 진행에 따라 '복습 시작하기 / 이어서 복습하기 / 한 번 더 복습하기'.

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/Card'
import { Chip } from '@/components/ui/Chip'
import { Screen } from '@/components/ui/Screen'
import { ANIME } from '@/data/content'
import { reviewableItems } from '@/data/savedContent'
import { reviewItemKey, todayReviewRun } from '@/domain/review'
import { isSaved } from '@/domain/saved'
import { PATHS, reviewTodayPlayPath } from '@/lib/paths'
import { useHeroStore } from '@/lib/store'
import { useNow } from '@/lib/useNow'
import { SavedItemRow } from './SavedItemRow'
import { savedRows } from './savedScope'

const ALL_ANIME = 'all'

export function TodayReviewPage() {
  const navigate = useNavigate()
  const now = useNow()
  const state = useHeroStore()
  const openTodayReview = useHeroStore((store) => store.openTodayReview)
  const restartTodayReview = useHeroStore((store) => store.restartTodayReview)
  const [animeFilter, setAnimeFilter] = useState(ALL_ANIME)
  const run = todayReviewRun(state, now)
  const hasCandidates = reviewableItems(state.saved).length > 0

  // 날짜 최초 진입 때 대상 고정. 자정을 넘기면 run이 null이 되어 다시 고정한다.
  useEffect(
    function fixTodayTargets() {
      if (run === null && hasCandidates) {
        openTodayReview()
      }
    },
    [run, hasCandidates, openTodayReview],
  )

  function handleBack() {
    navigate(PATHS.review)
  }
  function openLearn() {
    navigate(PATHS.learn)
  }

  if (run === null) {
    if (hasCandidates) {
      return null
    }
    return (
      <Screen screenId="04-2" title="오늘의 복습" titleSize="m" onBack={handleBack}>
        <EmptyState message="아직 저장한 표현이 없어요. 학습하며 마음에 드는 문장과 단어를 저장하면 오늘의 복습이 시작돼요." action={<Button onClick={openLearn}>학습하러 가기</Button>} />
      </Screen>
    )
  }

  const runItems = run.items
  const completedKeys = run.completedKeys
  const completed = run.status === 'completed'
  const animeIds = ANIME.filter((anime) => runItems.some((item) => item.animeId === anime.id))
  const visible = animeFilter === ALL_ANIME ? runItems : runItems.filter((item) => item.animeId === animeFilter)
  const rows = savedRows(visible, reviewItemKey)

  function openItem(itemKey: string) {
    if (completed) {
      restartTodayReview()
    }
    navigate(reviewTodayPlayPath(itemKey))
  }
  function start() {
    if (completed) {
      restartTodayReview()
    }
    navigate(reviewTodayPlayPath())
  }

  let startLabel = '복습 시작하기'
  if (completed) {
    startLabel = '한 번 더 복습하기'
  } else if (completedKeys.length > 0) {
    startLabel = '이어서 복습하기'
  }

  return (
    <Screen
      screenId="04-2"
      title="오늘의 복습"
      titleSize="m"
      onBack={handleBack}
      right={<span className="text-label-m font-bold whitespace-nowrap text-text-secondary">{completed ? `${runItems.length}개 완료` : `${runItems.length}개`}</span>}
      footer={
        <Button block onClick={start}>
          {startLabel}
        </Button>
      }
    >
      <div className="flex flex-col gap-sm pt-2xs">
        <div className="flex gap-xs">
          <Chip selected={animeFilter === ALL_ANIME} value={ALL_ANIME} onSelect={setAnimeFilter}>
            전체
          </Chip>
          {animeIds.map((anime) => (
            <Chip key={anime.id} selected={animeFilter === anime.id} value={anime.id} onSelect={setAnimeFilter}>
              {anime.titleKo}
            </Chip>
          ))}
        </div>
        {rows.map((row) => (
          <SavedItemRow
            key={row.key}
            row={row}
            saved={isSaved(state, row.item.type, row.item.itemId)}
            withSource={false}
            metaSuffix={completedKeys.includes(row.key) ? ' · 완료' : ''}
            onSelect={openItem}
          />
        ))}
      </div>
    </Screen>
  )
}
