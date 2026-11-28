// 저장함 복습: 04-7 '작품 전체 복습하기' · 04-8 '저장 항목 복습하기'. 카드는 오늘의 복습과 같은 04-3~04-6.
// 기준: 명세 03.4 04-8(저장 항목 조회 및 저장 해제/복습), 05.1(호감도는 오늘의 복습만 — 이 복습은 보상·학습일 없음), Figma 9-2631·9-2667.
// 대상은 들어올 때의 저장 항목으로 고정하고(도중에 해제해도 이번 복습엔 남음), 진행은 화면 상태만 — 나가면 처음부터.

import { useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { findAnime } from '@/data/content'
import { reviewableItems } from '@/data/savedContent'
import { PATHS, savedAnimePath, savedEpisodePath } from '@/lib/paths'
import { useHeroStore } from '@/lib/store'
import { ReviewPlayer, type CompleteOutcome } from './ReviewPlayer'
import { ALL_EPISODES, itemsInScope, toTypeFilter } from './savedScope'

export function PracticeReviewPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const animeId = searchParams.get('anime') ?? ''
  const episodeParam = searchParams.get('episode')
  const type = toTypeFilter(searchParams.get('type'))
  const saved = useHeroStore((store) => store.saved)
  const [items] = useState(() => reviewableItems(itemsInScope(saved, animeId, episodeParam ?? ALL_EPISODES, type)))
  const [completedKeys, setCompletedKeys] = useState<string[]>([])

  if (items.length === 0) {
    return <Navigate to={PATHS.review} replace />
  }

  function complete(itemKey: string): CompleteOutcome {
    const next = completedKeys.includes(itemKey) ? completedKeys : [...completedKeys, itemKey]
    setCompletedKeys(next)
    if (next.length === items.length) {
      return { kind: 'done', reward: null }
    }
    return { kind: 'progress' }
  }
  function restart() {
    setCompletedKeys([])
  }
  // 들어온 저장함으로 돌아간다: 회차 칸이 있으면 04-8, 없으면 04-7.
  function goBack() {
    if (episodeParam === null) {
      navigate(savedAnimePath(animeId))
      return
    }
    navigate(savedEpisodePath(animeId, episodeParam, type))
  }
  function goReviewHome() {
    navigate(PATHS.review)
  }

  const animeTitle = findAnime(animeId)?.titleKo ?? ''
  return (
    <ReviewPlayer
      title={`${animeTitle} 복습`}
      items={items}
      completedKeys={completedKeys}
      startKey={null}
      pickNote={`저장한 항목 ${items.length}개를 복습해요.`}
      doneTitle="복습 완료"
      onCompleteItem={complete}
      onRestart={restart}
      onBack={goBack}
      onHome={goReviewHome}
    />
  )
}
