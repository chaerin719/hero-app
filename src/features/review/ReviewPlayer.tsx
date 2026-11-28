// 복습 카드 진행: 04-3 단어 앞면 · 04-4 단어 뒷면 · 04-5 대사 복습 · 04-6 복습 완료. 오늘의 복습과 저장함 복습이 함께 쓴다.
// 기준: 명세 03.4 04-3~04-6, D05(정답 확인 후 '다음'으로 완료), E15(자료 누락 안내), Figma 9-2436 · 9-2468 · 9-2502 · 9-2542.
// 완료 기록과 보상은 부르는 쪽(onCompleteItem)이 한다 — 오늘의 복습은 저장소(ReviewRun), 저장함 복습은 화면 상태.
// Figma와 다른 곳: 앞면에서 '다음'은 완료 없이 넘기기(D05: 정답 확인 전엔 완료가 아님). '알고 있어요'와 뒷면 '다음'은 같은 동작.
// 04-6 보상 카드는 미션 보상까지 더한 값과 내역(Q14 +30° +30°), 같은 날 재완료면 +0°. 저장함 복습에는 보상 카드가 없다.

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { FallbackImage } from '@/components/ui/FallbackImage'
import { Flashcard } from '@/components/ui/Flashcard'
import { Screen } from '@/components/ui/Screen'
import { StatBadge } from '@/components/ui/StatBadge'
import { savedContentOf, type SavedSentence } from '@/data/savedContent'
import { reviewItemKey, type ReviewReward } from '@/domain/review'
import type { SavedItem } from '@/domain/state'
import { streakDays } from '@/domain/streak'
import { speakJapanese } from '@/lib/speech'
import { useHeroStore } from '@/lib/store'
import { useNow } from '@/lib/useNow'
import { countByType } from './savedScope'

export type CompleteOutcome = { kind: 'progress' } | { kind: 'done'; reward: ReviewReward | null } | { kind: 'ignored' }

// 화면 상태 전이:
// | 지금 상태          | 사건                         | 다음 상태                                        |
// | card(i, 가림)      | 뜻 보기 · 해석 보기           | card(i, 보임)                                    |
// | card(i, 보임)      | 다음 · 알고 있어요            | i 완료 → 다음 미완료 card(가림), 전부 끝나면 done |
// | card(i, 가림)      | 다음                         | 다음 미완료 card(가림), 완료 기록 없음             |
// | card(i, 보임)      | 다시 볼래요                   | 다음 미완료 card(가림), 완료 기록 없음(뒤에 또 나옴) |
// | card(i, *)         | 이전                         | card(i-1, 가림)                                  |
// | done               | 한 번 더 복습하기             | card(0, 가림)                                    |
type View = { kind: 'card'; index: number; revealed: boolean } | { kind: 'done'; reward: ReviewReward | null }

// from 다음 칸부터 한 바퀴 돌며 끝내지 않은 항목. 자기 자신까지 돌아오면 자기 자신.
function nextUndoneIndex(keys: string[], completed: string[], from: number): number {
  for (let step = 1; step <= keys.length; step += 1) {
    const index = (from + step) % keys.length
    const key = keys[index]
    if (key !== undefined && !completed.includes(key)) {
      return index
    }
  }
  return -1
}

function firstIndex(keys: string[], completed: string[], startKey: string | null): number {
  if (startKey !== null && keys.includes(startKey)) {
    return keys.indexOf(startKey)
  }
  const undone = nextUndoneIndex(keys, completed, keys.length - 1)
  return Math.max(undone, 0)
}

type Props = {
  title: string
  items: SavedItem[]
  completedKeys: string[]
  startKey: string | null
  // 04-3 아래 안내('저장한 항목 중 무작위 10개를 복습해요.').
  pickNote: string
  doneTitle: string
  onCompleteItem: (itemKey: string) => CompleteOutcome
  onRestart: () => void
  onBack: () => void
  onHome: () => void
}

export function ReviewPlayer({ title, items, completedKeys, startKey, pickNote, doneTitle, onCompleteItem, onRestart, onBack, onHome }: Props) {
  const keys = items.map(reviewItemKey)
  const [view, setView] = useState<View>(() => {
    return { kind: 'card', index: firstIndex(keys, completedKeys, startKey), revealed: false }
  })

  function show(index: number) {
    setView({ kind: 'card', index, revealed: false })
  }
  function reveal() {
    if (view.kind === 'card') {
      setView({ ...view, revealed: true })
    }
  }
  // 완료 없이 넘기기(앞면 '다음', '다시 볼래요').
  function skip() {
    if (view.kind !== 'card') {
      return
    }
    const next = nextUndoneIndex(keys, completedKeys, view.index)
    show(next < 0 ? view.index : next)
  }
  function completeCurrent() {
    if (view.kind !== 'card') {
      return
    }
    const key = keys[view.index]
    if (key === undefined) {
      return
    }
    const outcome = onCompleteItem(key)
    if (outcome.kind === 'done') {
      setView({ kind: 'done', reward: outcome.reward })
      return
    }
    if (outcome.kind === 'ignored') {
      onBack()
      return
    }
    const next = nextUndoneIndex(keys, [...completedKeys, key], view.index)
    show(next < 0 ? view.index : next)
  }
  function goNext() {
    if (view.kind === 'card' && view.revealed) {
      completeCurrent()
      return
    }
    skip()
  }
  function goPrevious() {
    if (view.kind === 'card' && view.index > 0) {
      show(view.index - 1)
    }
  }
  function restart() {
    onRestart()
    show(0)
  }

  if (view.kind === 'done') {
    return <DoneView title={doneTitle} items={items} reward={view.reward} onRestart={restart} onHome={onHome} />
  }

  const item = items[view.index]
  if (item === undefined) {
    return null
  }
  const content = savedContentOf(item)
  let screenId = '04-5'
  if (item.type === 'word') {
    screenId = view.revealed ? '04-4' : '04-3'
  }
  const position = view.index + 1

  return (
    <Screen
      screenId={screenId}
      title={title}
      titleSize="m"
      onBack={onBack}
      right={<span className="text-label-m font-bold whitespace-nowrap text-text-secondary">{`${position} / ${items.length}`}</span>}
    >
      <div className="flex min-h-full flex-col">
        <div className="-mt-2xs h-[6px] overflow-hidden rounded-[3px] bg-bg-overlay" role="progressbar" aria-valuenow={position} aria-valuemin={1} aria-valuemax={items.length}>
          <div className="h-full bg-bg-brand" style={{ width: `${(position / items.length) * 100}%` }} />
        </div>

        {content === undefined && <MissingCard onSkip={completeCurrent} />}
        {content !== undefined && content.kind === 'word' && (
          <div className="flex flex-col gap-md pt-[28px]">
            <Flashcard side={view.revealed ? 'back' : 'front'} japanese={content.japanese} reading={content.reading} korean={content.korean} example={content.example} />
            {view.revealed ? (
              <div className="flex gap-sm">
                <Button variant="secondary" className="flex-1 basis-0" onClick={skip}>
                  다시 볼래요
                </Button>
                <Button className="flex-1 basis-0" onClick={completeCurrent}>
                  알고 있어요
                </Button>
              </div>
            ) : (
              <Button block onClick={reveal}>
                뜻 보기
              </Button>
            )}
            <p className="text-center text-caption font-medium text-text-secondary">{view.revealed ? '‘다시 볼래요’는 오늘 한 번 더 복습에 추가돼요.' : pickNote}</p>
          </div>
        )}
        {content !== undefined && content.kind === 'dialogue' && <SentenceCard content={content} revealed={view.revealed} onReveal={reveal} />}

        <div className="mt-auto flex gap-sm pt-md pb-[24px]">
          <Button variant="secondary" className="w-[108px] shrink-0" disabled={view.index === 0} onClick={goPrevious}>
            이전
          </Button>
          <Button className="flex-1 basis-0" onClick={goNext}>
            다음
          </Button>
        </div>
      </div>
    </Screen>
  )
}

type SentenceProps = {
  content: SavedSentence
  revealed: boolean
  onReveal: () => void
}

// 04-5: 장면 190px(아래 스크림 + 출처 배지) · 원문 · 읽기 · 발음 듣기/해석 보기 · 해석 칸.
function SentenceCard({ content, revealed, onReveal }: SentenceProps) {
  const [speechFailed, setSpeechFailed] = useState(false)
  function listen() {
    const result = speakJapanese(content.japanese)
    setSpeechFailed(result.kind === 'unsupported')
  }
  return (
    <div className="flex flex-col gap-[14px] pt-[24px]">
      <div className="relative h-[190px] w-full overflow-hidden rounded-xl">
        <FallbackImage
          src={content.sceneImage}
          alt=""
          className="absolute inset-0 size-full object-cover"
          fallback={<span aria-hidden className="absolute inset-0 bg-gradient-to-r from-quote-from to-quote-to" />}
        />
        <span aria-hidden className="absolute inset-0 bg-gradient-to-b from-transparent from-50% to-scrim-review-scene" />
        <StatBadge tone="accent" label={content.sourceLabel} value={content.speakerJa} className="absolute top-[142px] left-[14px]" />
      </div>
      <div className="flex flex-col items-center gap-2xs text-center font-jp">
        <p className="w-full text-jp-quote font-bold text-text-primary">{content.japanese}</p>
        <p className="w-full text-jp-reading text-text-secondary">{content.reading}</p>
      </div>
      <div className="flex gap-sm">
        <Button variant="secondary" className="flex-1 basis-0" onClick={listen}>
          발음 듣기
        </Button>
        <Button className="flex-1 basis-0" disabled={revealed} onClick={onReveal}>
          해석 보기
        </Button>
      </div>
      <div className="rounded-lg bg-bg-surface-raised p-md text-center">
        {revealed ? <p className="text-body-l text-text-primary">{content.korean}</p> : <p className="text-body-m text-text-secondary">해석을 떠올린 뒤 확인해 보세요.</p>}
      </div>
      {speechFailed && <p className="text-center text-caption text-text-error">이 브라우저에서는 발음 듣기를 쓸 수 없어요.</p>}
    </div>
  )
}

type MissingProps = {
  onSkip: () => void
}

// E15: 원본 자료가 없으면 안내하고, 넘기면 완료로 친다(목록이 막히지 않게).
function MissingCard({ onSkip }: MissingProps) {
  return (
    <div className="flex flex-col items-center gap-md pt-[28px] text-center">
      <p className="text-body-l text-text-secondary">이 항목의 원본 자료를 찾을 수 없어요.</p>
      <Button variant="secondary" onClick={onSkip}>
        건너뛰기
      </Button>
    </div>
  )
}

type DoneProps = {
  title: string
  items: SavedItem[]
  reward: ReviewReward | null
  onRestart: () => void
  onHome: () => void
}

function rewardNote(reward: ReviewReward): string {
  if (reward.review === 0) {
    return '오늘 보상은 이미 받았어요'
  }
  if (reward.mission > 0) {
    return `복습 +${reward.review}° · 미션 +${reward.mission}°`
  }
  return '누적 호감도에 반영'
}

// 04-6: 완료 원 104px · 제목 · 단어/대사 수 · 연속 학습 배지 · 보상 카드(Figma 위 470px) · 아래 버튼 두 개.
function DoneView({ title, items, reward, onRestart, onHome }: DoneProps) {
  const now = useNow()
  const activityDays = useHeroStore((store) => store.activityDays)
  const counts = countByType(items)
  return (
    <Screen screenId="04-6">
      <div className="flex min-h-full flex-col items-center gap-[14px] pt-[92px]">
        <div className="flex size-[104px] items-center justify-center rounded-full bg-gradient-to-r from-done-from to-done-to">
          <img src="/assets/icon/check.svg" alt="" width={32.3333} height={22.5833} draggable={false} />
        </div>
        <h1 className="pt-xs text-title-l font-bold text-text-primary">{title}</h1>
        <div className="flex w-full justify-between rounded-xl border border-border-default bg-bg-surface px-xl py-lg whitespace-nowrap shadow-card">
          <div className="flex flex-1 flex-col items-center">
            <span className="text-body-m text-text-secondary">단어</span>
            <span className="text-display font-bold text-text-brand">{counts.words}</span>
          </div>
          <div className="flex flex-1 flex-col items-center">
            <span className="text-body-m text-text-secondary">대사</span>
            <span className="text-display font-bold text-text-brand">{counts.sentences}</span>
          </div>
        </div>
        <StatBadge tone="brand" label="연속 학습" value={`${streakDays(activityDays, now)}일`} />
        {reward !== null && (
          <div className="mt-[32px] flex w-full items-center gap-xs rounded-lg bg-bg-surface px-lg py-md leading-[1.2] whitespace-nowrap">
            <div className="flex min-w-0 flex-1 flex-col gap-2xs">
              <span className="text-[14px] font-medium text-text-secondary">오늘의 복습 보상</span>
              <span className="text-[32px] font-bold text-text-brand">{`+${reward.review + reward.mission}°`}</span>
            </div>
            <span className="text-[13px] text-text-secondary">{rewardNote(reward)}</span>
          </div>
        )}
        <div className="mt-auto flex w-full flex-col gap-sm pt-md pb-[32px]">
          <p className="text-center text-caption font-medium text-text-secondary">저장한 항목은 언제든 다시 복습할 수 있어요.</p>
          <Button block onClick={onRestart}>
            한 번 더 복습하기
          </Button>
          <Button block variant="secondary" onClick={onHome}>
            복습 홈으로
          </Button>
        </div>
      </div>
    </Screen>
  )
}
