// 02-1 홈 Lv.0 · 02-4 홈 Lv.3 · 02-5 홈 Lv.5 · 02-6 홈 Lv.10 — 하나의 홈이 레벨별 배경으로 바뀐다.
// 기준: 명세 03.2·04장 홈(Glass HUD, 연속 학습, AI 채팅·데일리 미션, 대사창), 05.2, Figma node 35-3136·35-3333·35-3397·35-3461.
// 홈 위 팝업 순서: 01-6 우승 로딩(앱 실행당 1회) → 02-3 레벨업 → 02-2 미션(버튼).
// TODO(5-1·5-7): Figma 배경·캐릭터 원본 이미지, Glass HUD 세부.

import { useState } from 'react'
import { useNavigate } from 'react-router'
import { characterName, findCharacter } from '@/data/content'
import type { BackgroundId } from '@/domain/level'
import { DAY_MS, kstWeekKey } from '@/domain/time'
import { PATHS } from '@/lib/paths'
import { characterStatus, streakDays } from '@/lib/selectors'
import { useHeroStore } from '@/lib/store'
import { useNow } from '@/lib/useNow'
import { DailyMissionModal } from './DailyMissionModal'
import { LevelUpModal } from './LevelUpModal'
import { hasShownWinnerThisLaunch, WinnerLoadingModal } from './WinnerLoadingModal'

const BACKGROUND_CLASS: Record<BackgroundId, string> = {
  shrine: 'from-rose-300 via-amber-200 to-stone-500',
  cafe: 'from-amber-200 via-orange-300 to-amber-800',
  restaurant: 'from-red-300 via-rose-500 to-stone-800',
  banquet: 'from-yellow-200 via-amber-400 to-purple-900',
}

const BACKGROUND_NAME: Record<BackgroundId, string> = {
  shrine: '신사',
  cafe: '카페',
  restaurant: '레스토랑',
  banquet: '연회장',
}

const SCREEN_BY_BACKGROUND: Record<BackgroundId, string> = {
  shrine: '02-1',
  cafe: '02-4',
  restaurant: '02-5',
  banquet: '02-6',
}

type Overlay = { kind: 'none' } | { kind: 'mission' }

export function HomePage() {
  const navigate = useNavigate()
  const now = useNow()
  const state = useHeroStore()
  const [overlay, setOverlay] = useState<Overlay>({ kind: 'none' })
  const [winnerDone, setWinnerDone] = useState(hasShownWinnerThisLaunch)
  const user = state.user
  if (user === null) {
    return null
  }

  const status = characterStatus(state, user.selectedCharacterId, now)
  const character = findCharacter(user.selectedCharacterId)
  // 우승 로딩은 지난주 결과가 있고, 주간 결과(05-3)를 확인한 뒤에만(E12·D02).
  const latestSnapshot = state.weeklySnapshots.at(-1)
  const previousWeekKey = kstWeekKey(now - 7 * DAY_MS)
  const hasLastWeekWinner = latestSnapshot !== undefined && latestSnapshot.weekKey === previousWeekKey
  const showWinner = !winnerDone && hasLastWeekWinner && state.weeklyResult.kind === 'none'
  const showLevelUp = !showWinner && state.levelUp.kind === 'pending'
  const gaugeText = status.progress.nextThreshold === null ? 'MAX' : `${status.affinity}° / ${status.progress.nextThreshold}°`

  function openChat() {
    navigate(PATHS.chat)
  }
  function openMission() {
    setOverlay({ kind: 'mission' })
  }
  function closeOverlay() {
    setOverlay({ kind: 'none' })
  }
  function finishWinner() {
    setWinnerDone(true)
  }

  return (
    <div
      className={`relative flex h-full flex-col bg-gradient-to-b ${BACKGROUND_CLASS[status.background]}`}
      data-screen={SCREEN_BY_BACKGROUND[status.background]}
      data-background={status.background}
    >
      <div className="m-md flex items-center gap-sm rounded-xl border border-white/40 bg-white/30 p-sm backdrop-blur-md">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-bg-surface text-label-m font-bold" aria-hidden>
          {characterName(user.selectedCharacterId).slice(0, 1)}
        </div>
        <div className="flex-1">
          <div className="flex items-baseline justify-between text-text-on-brand">
            <span className="text-title-m font-bold">Lv. {status.progress.level}</span>
            <span className="text-caption">♡ {gaugeText}</span>
          </div>
          <div className="mt-2xs h-2 rounded-full bg-white/40" role="progressbar" aria-valuenow={Math.round(status.progress.ratio * 100)}>
            <div className="h-2 rounded-full bg-white" style={{ width: `${Math.min(100, status.progress.ratio * 100)}%` }} />
          </div>
        </div>
      </div>

      <div className="mx-md w-fit rounded-full bg-bg-surface/90 px-sm py-2xs text-label-m text-text-brand">연속 학습 {streakDays(state)}일</div>

      <div className="absolute top-40 right-md flex flex-col gap-md">
        <button type="button" onClick={openChat} className="flex flex-col items-center text-caption text-text-on-brand">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/40 backdrop-blur">💬</span>
          AI 채팅
        </button>
        <button type="button" onClick={openMission} className="flex flex-col items-center text-caption text-text-on-brand">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/40 backdrop-blur">☑</span>
          데일리 미션
        </button>
      </div>

      <div className="flex flex-1 items-end justify-center" aria-label={`${BACKGROUND_NAME[status.background]} 배경`}>
        <div className="mb-xs h-72 w-40 rounded-t-full bg-black/40" aria-hidden />
      </div>

      <div className="m-md rounded-xl bg-white/85 p-md backdrop-blur">
        <span className="rounded-full bg-bg-brand px-sm py-2xs text-label-m text-text-on-brand">{character?.nameKo}</span>
        <p className="mt-xs text-body-l">{character?.homeLine.korean}</p>
        <p className="font-jp text-jp-reading text-text-tertiary">{character?.homeLine.japanese}</p>
      </div>

      {showWinner && latestSnapshot !== undefined && <WinnerLoadingModal snapshot={latestSnapshot} onDone={finishWinner} />}
      {showLevelUp && <LevelUpModal />}
      {overlay.kind === 'mission' && <DailyMissionModal todayAffinity={status.today} onClose={closeOverlay} />}
    </div>
  )
}
