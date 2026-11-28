// 04-2 오늘의 복습 리스트 · 04-3 단어 앞면 · 04-4 단어 뒷면 · 04-5 대사 복습 · 04-6 복습 완료(같은 경로의 상태).
// 기준: 명세 03.4 04-2~04-6, 09.4(/review/today = 카드 상태와 완료 포함), D05(최대 10개), Figma node 9-2398~9-2542.
// TODO(5-4): 대상 스냅샷·진행 복원(ReviewRun). 지금은 진행도를 화면 상태로만 가진다.

import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { Button } from '@/components/ui/Button'
import { ListRow } from '@/components/ui/Card'
import { Screen } from '@/components/ui/Screen'
import { findSentence, findWord } from '@/data/content'
import { REVIEW_MAX_ITEMS, type ReviewReward } from '@/domain/review'
import type { SavedItem } from '@/domain/state'
import { PATHS } from '@/lib/paths'
import { useHeroStore } from '@/lib/store'

// 화면 상태 전이:
// | 지금 상태   | 사건              | 다음 상태                              |
// | list        | 복습 시작         | 첫 미완료 항목(word front 또는 sentence) |
// | word front  | 정답 보기         | word back                              |
// | word back   | 다음              | 다음 미완료 항목 또는 done             |
// | sentence    | 확인              | 다음 미완료 항목 또는 done             |
type View =
  | { kind: 'list' }
  | { kind: 'word'; index: number; side: 'front' | 'back' }
  | { kind: 'sentence'; index: number }
  | { kind: 'done'; reward: ReviewReward }

function viewFor(items: SavedItem[], index: number): View | null {
  const item = items[index]
  if (item === undefined) {
    return null
  }
  if (item.type === 'word') {
    return { kind: 'word', index, side: 'front' }
  }
  return { kind: 'sentence', index }
}

function nextUndoneIndex(items: SavedItem[], completed: string[]): number {
  return items.findIndex((item) => !completed.includes(item.itemId))
}

const SCREEN_ID: Record<View['kind'], string> = {
  list: '04-2',
  word: '04-3',
  sentence: '04-5',
  done: '04-6',
}

export function TodayReviewPage() {
  const navigate = useNavigate()
  const saved = useHeroStore((store) => store.saved)
  const completeReview = useHeroStore((store) => store.completeReview)
  const [items] = useState(() => saved.slice(0, REVIEW_MAX_ITEMS))
  const [completed, setCompleted] = useState<string[]>([])
  const [view, setView] = useState<View>({ kind: 'list' })

  if (items.length === 0) {
    return <Navigate to={PATHS.review} replace />
  }

  function openNext(done: string[]) {
    const index = nextUndoneIndex(items, done)
    const next = viewFor(items, index)
    if (next !== null) {
      setView(next)
      return
    }
    setView({ kind: 'done', reward: completeReview() })
  }
  function start() {
    openNext(completed)
  }
  function finishCurrent() {
    if (view.kind !== 'word' && view.kind !== 'sentence') {
      return
    }
    const item = items[view.index]
    if (item === undefined) {
      return
    }
    const done = [...completed, item.itemId]
    setCompleted(done)
    openNext(done)
  }
  function flip() {
    if (view.kind === 'word') {
      setView({ ...view, side: 'back' })
    }
  }
  function backToReview() {
    navigate(PATHS.review)
  }
  function goHome() {
    navigate(PATHS.home)
  }

  let screenId = SCREEN_ID[view.kind]
  if (view.kind === 'word' && view.side === 'back') {
    screenId = '04-4'
  }

  return (
    <Screen screenId={screenId} title="오늘의 복습" onBack={backToReview}>
      {view.kind === 'list' && (
        <>
          <p className="mb-sm text-body-m text-text-tertiary">
            {completed.length} / {items.length} 완료
          </p>
          <div className="flex flex-col gap-xs">
            {items.map((item) => (
              <ListRow
                key={`${item.type}:${item.itemId}`}
                title={item.type === 'word' ? (findWord(item.itemId)?.japanese ?? '자료 없음') : (findSentence(item.itemId)?.japanese ?? '자료 없음')}
                subtitle={item.type === 'word' ? '단어' : '대사'}
                trailing={completed.includes(item.itemId) ? '완료 ✓' : ''}
              />
            ))}
          </div>
          <Button block className="mt-xl" onClick={start}>
            복습 시작
          </Button>
        </>
      )}

      {view.kind === 'word' && (
        <div className="flex flex-col items-center gap-md pt-xl text-center">
          <p className="font-jp text-jp-quote font-bold">{findWord(items[view.index]?.itemId ?? '')?.japanese}</p>
          {view.side === 'back' && (
            <>
              <p className="font-jp text-jp-reading text-text-tertiary">{findWord(items[view.index]?.itemId ?? '')?.reading}</p>
              <p className="text-title-m">{findWord(items[view.index]?.itemId ?? '')?.korean}</p>
            </>
          )}
          {view.side === 'front' ? (
            <Button block onClick={flip}>
              정답 보기
            </Button>
          ) : (
            <Button block onClick={finishCurrent}>
              다음
            </Button>
          )}
        </div>
      )}

      {view.kind === 'sentence' && (
        <div className="flex flex-col gap-md pt-xl">
          <p className="font-jp text-jp-line">{findSentence(items[view.index]?.itemId ?? '')?.japanese}</p>
          <p className="font-jp text-jp-reading text-text-tertiary">{findSentence(items[view.index]?.itemId ?? '')?.reading}</p>
          <p className="text-body-l">{findSentence(items[view.index]?.itemId ?? '')?.korean}</p>
          <Button block onClick={finishCurrent}>
            확인
          </Button>
        </div>
      )}

      {view.kind === 'done' && (
        <div className="flex flex-col items-center gap-md pt-24 text-center">
          <p className="text-title-m font-bold">오늘의 복습 완료!</p>
          <p className="text-display font-bold text-text-brand">+{view.reward.review + view.reward.mission}°</p>
          <p className="text-body-m text-text-tertiary">
            복습 +{view.reward.review}° · 미션 +{view.reward.mission}°
          </p>
          <Button block onClick={goHome}>
            홈으로
          </Button>
        </div>
      )}
    </Screen>
  )
}
