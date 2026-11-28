// 오늘의 복습 카드(04-3~04-6). 대상·진행은 저장소의 ReviewRun — 도중에 나가거나 새로고침해도 끝낸 항목은 남는다(D05 진행 복원).
// 기준: 명세 03.4 04-3~04-6, 05.1·05.3(목록 전체 완료 때 +30° + 미션 +30°), QA Q14.
// 오늘 대상이 없거나(직접 주소 진입·자정 경과) 이미 끝난 목록이면 04-2로 보낸다 — 04-2가 대상을 고정·표시한다.

import { useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { todayReviewRun } from '@/domain/review'
import { PATHS } from '@/lib/paths'
import { useHeroStore } from '@/lib/store'
import { useNow } from '@/lib/useNow'
import { ReviewPlayer, type CompleteOutcome } from './ReviewPlayer'

export function TodayReviewPlayPage() {
  const navigate = useNavigate()
  const now = useNow()
  const [searchParams] = useSearchParams()
  const state = useHeroStore()
  const completeReviewItem = useHeroStore((store) => store.completeReviewItem)
  const restartTodayReview = useHeroStore((store) => store.restartTodayReview)
  // 이번 화면에서 목록을 끝냈는지. 끝낸 뒤엔 run이 completed여도 04-6을 계속 보인다.
  const [finishedHere, setFinishedHere] = useState(false)
  const todayRun = todayReviewRun(state, now)

  if (todayRun === null || (todayRun.status === 'completed' && !finishedHere)) {
    return <Navigate to={PATHS.reviewToday} replace />
  }

  function complete(itemKey: string): CompleteOutcome {
    const result = completeReviewItem(itemKey)
    if (result.kind === 'completed') {
      setFinishedHere(true)
      return { kind: 'done', reward: result.reward }
    }
    return result
  }
  function restart() {
    restartTodayReview()
    setFinishedHere(false)
  }
  function backToList() {
    navigate(PATHS.reviewToday)
  }
  function goReviewHome() {
    navigate(PATHS.review)
  }

  return (
    <ReviewPlayer
      title="오늘의 복습"
      items={todayRun.items}
      completedKeys={todayRun.completedKeys}
      startKey={searchParams.get('item')}
      pickNote={`저장한 항목 중 무작위 ${todayRun.items.length}개를 복습해요.`}
      doneTitle="오늘의 복습 완료"
      onCompleteItem={complete}
      onRestart={restart}
      onBack={backToList}
      onHome={goReviewHome}
    />
  )
}
