// 02-1 홈 Lv.0 · 02-4 홈 Lv.3 · 02-5 홈 Lv.5 · 02-6 홈 Lv.10 — 하나의 홈이 레벨별 배경으로 바뀐다.
// 기준: 명세 03.2·04장 홈(원본 캐릭터와 배경은 독립 레이어, Glass HUD, 연속 학습, AI 채팅·데일리 미션, 대사창), 05.2,
// Figma node 35-3136(배치를 읽은 화면)·35-3333·35-3397·35-3461.
// 배경·캐릭터는 탭 막대 뒤까지 화면 틀 전체(402×874) 기준으로 놓는다 — 이 파일의 최상위는 위치 기준(relative)을 두지 않아
// absolute 레이어가 app/AppShell의 화면 틀을 기준으로 잡힌다(Figma와 같은 좌표).
// 홈 위 팝업 순서: 01-6 우승 로딩(앱 실행당 1회) → 02-3 레벨업 → 02-2 미션(버튼).
// 화면 ID는 레벨로 정하고, 그림·대사는 열린 배경 중 있는 가장 높은 것(02-4 예외 '배경 파일 없으면 이전 해금 배경').
// 파일을 불러오지 못하면 그 배경의 색 그라데이션으로 대체한다.

import { useState } from 'react'
import { useNavigate } from 'react-router'
import { FallbackImage } from '@/components/ui/FallbackImage'
import { BACKGROUND_IMAGES, BACKGROUND_NAMES, findCharacter } from '@/data/content'
import { latestUnlocked, type BackgroundId } from '@/domain/level'
import { DAY_MS, kstWeekKey } from '@/domain/time'
import { PATHS } from '@/lib/paths'
import { characterStatus, streakDays } from '@/lib/selectors'
import { useHeroStore } from '@/lib/store'
import { useNow } from '@/lib/useNow'
import { DailyMissionModal } from './DailyMissionModal'
import { LevelUpModal } from './LevelUpModal'
import { hasShownWinnerThisLaunch, WinnerLoadingModal } from './WinnerLoadingModal'

// 배경 파일이 없거나 실패하면 쓰는 색(02-4 예외: 배경 파일 없으면 대체).
const BACKGROUND_FALLBACK_CLASS: Record<BackgroundId, string> = {
  shrine: 'from-rose-300 via-amber-200 to-stone-500',
  cafe: 'from-amber-200 via-orange-300 to-amber-800',
  restaurant: 'from-red-300 via-rose-500 to-stone-800',
  banquet: 'from-yellow-200 via-amber-400 to-purple-900',
}

const SCREEN_BY_BACKGROUND: Record<BackgroundId, string> = {
  shrine: '02-1',
  cafe: '02-4',
  restaurant: '02-5',
  banquet: '02-6',
}

const DEGREE = new Intl.NumberFormat('ko-KR')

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
  const character = findCharacter(user.selectedCharacterId)
  if (character === undefined) {
    return null
  }

  const status = characterStatus(state, user.selectedCharacterId, now)
  // 우승 로딩은 지난주 결과가 있고, 주간 결과(05-3)를 확인한 뒤에만(E12·D02).
  const latestSnapshot = state.weeklySnapshots.at(-1)
  const previousWeekKey = kstWeekKey(now - 7 * DAY_MS)
  const hasLastWeekWinner = latestSnapshot !== undefined && latestSnapshot.weekKey === previousWeekKey
  const showWinner = !winnerDone && hasLastWeekWinner && state.weeklyResult.kind === 'none'
  const showLevelUp = !showWinner && state.levelUp.kind === 'pending'
  const next = status.progress.nextThreshold
  const gaugeText = next === null ? `${DEGREE.format(status.affinity)}° · MAX` : `${DEGREE.format(status.affinity)}° / ${DEGREE.format(next)}°`
  const fillPercent = Math.min(100, status.progress.ratio * 100)
  const level = status.progress.level
  const image = latestUnlocked(level, BACKGROUND_IMAGES)
  const background = image?.background ?? status.background
  const backgroundFallback = <div className={`absolute inset-0 bg-gradient-to-b ${BACKGROUND_FALLBACK_CLASS[background]}`} />
  const line = latestUnlocked(level, character.homeLines)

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
    <div className="flex h-full flex-col" data-screen={SCREEN_BY_BACKGROUND[status.background]} data-background={background}>
      <div className="absolute inset-0" role="img" aria-label={`${BACKGROUND_NAMES[background]} 배경`}>
        <FallbackImage src={image?.value ?? null} alt="" className="absolute inset-0 size-full object-cover" fallback={backgroundFallback} />
      </div>
      <FallbackImage
        src={character.spriteImage}
        alt={character.nameKo}
        className="pointer-events-none absolute top-[152px] left-1/2 h-[598px] w-[402px] max-w-none -translate-x-1/2 object-cover"
        fallback={null}
      />

      <div className="absolute top-[58px] right-md left-md flex flex-col items-start gap-sm">
        <div className="flex w-full items-center gap-[10px] rounded-[30px] border border-glass-profile-border bg-glass-profile py-[5px] pr-sm pl-[5px]">
          <div className="size-[54px] shrink-0 overflow-hidden rounded-full border-[1.6px] border-glass-avatar-border">
            <FallbackImage
              src={character.avatarImage}
              alt=""
              className="size-full object-cover"
              fallback={<span className="flex size-full items-center justify-center bg-bg-surface text-label-m font-bold">{character.nameKo.slice(0, 1)}</span>}
            />
          </div>
          <div className="flex w-[280px] min-w-0 flex-col gap-[6px] text-text-on-brand">
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-2xs leading-normal">
                <span className="text-[14px] font-medium">Lv.</span>
                <span className="text-[21px] font-bold">{status.progress.level}</span>
              </p>
              <p className="flex items-center gap-[5px] text-[12px] leading-normal font-medium">
                <img src="/assets/icon/affinity.svg" alt="" width={15} height={15} />
                <span aria-label="누적 호감도">{gaugeText}</span>
              </p>
            </div>
            <div
              className="h-[7px] w-full overflow-hidden rounded-[4px] bg-glass-track"
              role="progressbar"
              aria-label="다음 레벨까지"
              aria-valuenow={Math.round(fillPercent)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              {fillPercent > 0 && (
                <div className="h-full rounded-[4px] border border-progress-fill-border bg-progress-fill" style={{ width: `${fillPercent}%` }} />
              )}
            </div>
          </div>
        </div>
        <p className="flex items-center gap-[6px] rounded-[20px] border border-glass-chip-border bg-glass-chip px-sm py-[6px] leading-normal">
          <img src="/assets/icon/calendar.svg" alt="" width={18} height={18} />
          <span className="text-[13px] font-medium text-text-secondary">연속 학습</span>
          <span className="text-[14px] font-bold text-text-brand">{streakDays(state, now)}일</span>
        </p>
      </div>

      <div className="absolute top-[242px] right-md flex w-[66px] flex-col items-center gap-md">
        <SideAction label="AI 채팅" icon="/assets/icon/chat.svg" iconWidth={21.5} iconHeight={21.5} onClick={openChat} />
        <SideAction label="데일리 미션" icon="/assets/icon/mission.svg" iconWidth={22.5833} iconHeight={21.5} onClick={openMission} />
      </div>

      <div className="relative mt-auto px-md pb-md">
        <div className="relative flex flex-col gap-xs rounded-xl border border-glass-dialogue-border bg-glass-dialogue px-lg pt-[28px] pb-lg shadow-dialogue backdrop-blur-[6px]">
          <span className="absolute -top-[17px] left-[17px] rounded-full border border-white/55 bg-bg-brand px-md py-xs text-label-m font-bold text-text-on-brand">
            {character.nameKo}
          </span>
          {line !== null && <p className="text-body-l text-text-primary">{line.value.korean}</p>}
          {line !== null && (
            <p lang="ja" className="font-jp text-jp-reading text-text-secondary">
              {line.value.japanese}
            </p>
          )}
        </div>
      </div>

      {showWinner && latestSnapshot !== undefined && <WinnerLoadingModal snapshot={latestSnapshot} onDone={finishWinner} />}
      {showLevelUp && <LevelUpModal />}
      {overlay.kind === 'mission' && <DailyMissionModal onClose={closeOverlay} />}
    </div>
  )
}

type SideActionProps = {
  label: string
  icon: string
  iconWidth: number
  iconHeight: number
  onClick: () => void
}

function SideAction({ label, icon, iconWidth, iconHeight, onClick }: SideActionProps) {
  return (
    <button type="button" onClick={onClick} className="flex w-[66px] flex-col items-center gap-[5px]">
      <span className="flex size-12 items-center justify-center rounded-full border-[1.2px] border-glass-action-border bg-glass-action">
        <span className="flex size-[26px] items-center justify-center">
          <img src={icon} alt="" width={iconWidth} height={iconHeight} />
        </span>
      </span>
      <span className="text-[11px] leading-normal font-medium text-white text-shadow-on-photo">{label}</span>
    </button>
  )
}
