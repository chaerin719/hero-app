// 03-10 학습 완료. 보상(+50° · +10° · 이미 완료 0°)과 누적 호감도(전 → 후), 레벨 진행, 다음 학습/홈.
// 기준: 명세 03.3 03-10(완료 이벤트 idempotent, 진급 시 02-3은 홈에서), 05.2 레벨 표, Figma node 35-3772
// (body 위 96px·아래 54px·좌우 30px, 완료 원 104px, 보상 카드, 진행 막대 10px, 아래 버튼 2개).
// 진행 막대: 레벨이 오르면 Figma처럼 가득 채우고 'Lv.1 → Lv.2 달성', 아니면 다음 레벨까지 비율과 남은 호감도.
// Figma와 다른 곳: 이 완료로 데일리 미션을 달성하면 보상 카드에 '데일리 미션 달성 +30°' 한 줄(누적 전 → 후에 미션 보상이 들어가므로).

import type { CSSProperties } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router'
import { Button } from '@/components/ui/Button'
import { characterShortName } from '@/data/content'
import { totalAffinity } from '@/domain/affinity'
import { levelOf, levelProgress } from '@/domain/level'
import { findSession } from '@/domain/session'
import { withParticle } from '@/lib/korean'
import { PATHS } from '@/lib/paths'
import { useHeroStore } from '@/lib/store'
import type { ResultState } from './SessionPage'

// 새로고침 등으로 이동 상태가 없으면 0으로 본다(완료는 이미 저장됨).
function resultOf(state: unknown): ResultState {
  if (typeof state === 'object' && state !== null && 'rewardAmount' in state && 'missionAmount' in state) {
    return state as ResultState
  }
  return { rewardAmount: 0, missionAmount: 0 }
}

export function ResultPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { sessionId = '' } = useParams()
  const session = useHeroStore((store) => findSession(store, sessionId))
  const ledger = useHeroStore((store) => store.ledger)

  if (session === undefined) {
    return <Navigate to={PATHS.learn} replace />
  }
  const { rewardAmount: reward, missionAmount } = resultOf(location.state)
  const after = totalAffinity(ledger, session.characterId)
  const before = after - reward - missionAmount

  function nextLearning() {
    navigate(PATHS.learn)
  }
  function goHome() {
    navigate(PATHS.home)
  }

  return (
    <div className="flex h-full flex-col gap-[14px] overflow-y-auto bg-bg-base px-[30px] pt-24 pb-[54px]" data-screen="03-10">
      <div className="flex flex-col items-center gap-xl">
        <div className="flex size-[104px] items-center justify-center rounded-full bg-gradient-to-r from-done-from to-done-to">
          <span className="relative block size-[52px]">
            {/* Figma 35:3788: 체크는 52px 칸 안 위 16.25px·왼쪽 10.83px(선 굵기 포함) */}
            <img src="/assets/icon/check.svg" alt="" width={32.3333} height={22.5833} className="absolute top-[15.25px] left-[9.83px]" draggable={false} />
          </span>
        </div>
        <div className="flex w-full flex-col items-center gap-xs text-center leading-normal">
          <h1 className="text-[22px] font-bold text-text-primary">학습 완료!</h1>
          <p className="text-[15px] text-text-secondary">{withParticle(characterShortName(session.characterId), '와', '과')} 조금 더 가까워졌어요.</p>
        </div>
        <div className="flex w-full flex-col gap-sm rounded-[20px] bg-bg-surface px-md py-lg text-center leading-normal">
          <p className="text-[15px] font-medium text-text-secondary">획득 호감도</p>
          <p className="text-[54px] font-bold text-text-brand">+{reward}°</p>
          <p className="text-[15px] font-medium whitespace-pre-wrap text-text-secondary">{`누적 호감도  ${before.toLocaleString()}° → ${after.toLocaleString()}°`}</p>
          {missionAmount > 0 && <p className="text-[15px] font-bold text-text-accent">데일리 미션 달성 +{missionAmount}°</p>}
          {reward === 0 && <p className="text-body-m text-text-tertiary">이미 완료한 학습이라 기본 보상은 없어요.</p>}
        </div>
        <LevelProgress before={before} after={after} />
      </div>
      <div className="min-h-0 flex-1" />
      <div className="flex flex-col gap-xs">
        <Button block onClick={nextLearning}>
          다음 학습
        </Button>
        <Button variant="secondary" block onClick={goHome}>
          홈으로 돌아가기
        </Button>
      </div>
    </div>
  )
}

type LevelProgressProps = {
  before: number
  after: number
}

function LevelProgress({ before, after }: LevelProgressProps) {
  const levelBefore = levelOf(before)
  const progress = levelProgress(after)
  const leveledUp = progress.level > levelBefore
  const ratio = leveledUp ? 1 : progress.ratio
  const fill: CSSProperties = { width: `${Math.round(ratio * 100)}%` }

  let label = `Lv.${levelBefore} → Lv.${progress.level} 달성`
  if (!leveledUp && progress.nextThreshold === null) {
    label = `Lv.${progress.level} · 최고 레벨`
  }
  if (!leveledUp && progress.nextThreshold !== null) {
    label = `Lv.${progress.level} · 다음 레벨까지 ${(progress.nextThreshold - after).toLocaleString()}°`
  }

  return (
    <div className="flex w-full flex-col gap-sm text-center leading-normal">
      <div className="h-[10px] w-full overflow-hidden rounded-[5px] bg-bg-overlay" role="progressbar" aria-valuenow={Math.round(ratio * 100)} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full rounded-[5px] bg-bg-brand" style={fill} />
      </div>
      <p className="text-label-l font-bold text-text-brand">{label}</p>
      <p className="text-[13px] text-text-secondary">전체 영상 +50° · 클립 / 명대사 +10°</p>
    </div>
  )
}
