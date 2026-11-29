// 02-2 데일리 미션. 오늘 미션 3개(발표용 고정 2 + 오늘의 복습 1)의 달성·진행도와 오늘 받을 수 있는 미션 호감도.
// 기준: 명세 03.2 02-2, 05.3(자동 지급·수동 수령 버튼 없음), D05·D10, Figma node 35-3200
// (닫기 44px 위 196px, 카드 342px 위 250px·안쪽 20px·사이 16px, 진행 막대 8px, 할 일 줄 사이 14px, 안내 문구 카드 아래 18px).
// 지급은 학습·복습 완료 때 domain/mission이 이미 했다 — 이 창은 보여 주기만 한다.
// Figma와 다른 곳: 목표가 2 이상인 미션은 달성 전 진행도('1/2')를 줄에 붙인다(명세 02-2 '진행도'),
// 저장한 표현이 없으면 복습 줄에 저장 유도 문구(D10), 402px보다 좁은 화면에선 카드가 좌우 30px 안으로 줄어든다(Q32 — Figma는 342px 고정).

import { Overlay } from '@/components/ui/Overlay'
import { isMissionAchieved, MISSION_REWARD } from '@/domain/mission'
import type { Mission, MissionId } from '@/domain/state'
import { todayMissions, todayReviewCount } from '@/lib/selectors'
import { useHeroStore } from '@/lib/store'
import { useNow } from '@/lib/useNow'

const MISSION_TITLE: Record<MissionId, string> = {
  clip_1: '클립 영상 1개 학습',
  script_2: '명대사 2개 학습',
  review: '오늘의 복습',
}

function missionTitle(mission: Mission, reviewCount: number): string {
  if (mission.id === 'review' && reviewCount > 0) {
    return `${MISSION_TITLE.review} ${reviewCount}개`
  }
  return MISSION_TITLE[mission.id]
}

type Props = {
  onClose: () => void
}

export function DailyMissionModal({ onClose }: Props) {
  const now = useNow()
  const state = useHeroStore()
  const missions = todayMissions(state, now).items
  const reviewCount = todayReviewCount(state, now)
  let achievedCount = 0
  for (const mission of missions) {
    if (isMissionAchieved(mission)) {
      achievedCount += 1
    }
  }
  const fillPercent = Math.round((achievedCount / missions.length) * 100)
  const maxReward = missions.length * MISSION_REWARD

  return (
    <Overlay screenId="02-2" tone="deep" onDismiss={onClose}>
      <section role="dialog" aria-modal="true" aria-label="오늘의 미션" className="absolute inset-x-[30px] top-[196px] mx-auto flex max-w-[342px] flex-col">
        <button
          type="button"
          aria-label="닫기"
          onClick={onClose}
          className="flex size-[44px] items-center justify-center self-end rounded-full border border-border-default bg-bg-surface text-label-l font-bold text-text-primary"
        >
          ✕
        </button>
        <div className="mt-[10px] flex flex-col gap-md rounded-[20px] bg-bg-surface p-lg">
          <div className="flex items-center justify-between leading-[1.2] font-bold whitespace-nowrap">
            <h2 className="text-[20px] text-text-primary">오늘의 미션</h2>
            <p className="text-[13px] text-text-brand">
              {achievedCount}/{missions.length} 완료
            </p>
          </div>
          <div
            className="h-[8px] w-full overflow-hidden rounded-[4px] bg-bg-surface-raised"
            role="progressbar"
            aria-label="오늘 미션 달성"
            aria-valuenow={fillPercent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="h-full rounded-[4px] bg-bg-brand" style={{ width: `${fillPercent}%` }} />
          </div>
          <div className="flex items-center justify-between gap-sm rounded-[12px] bg-bg-base px-[14px] py-sm leading-[1.2] whitespace-nowrap">
            <p className="text-[14px] font-medium text-text-secondary">오늘 획득 가능한 호감도</p>
            <p className="text-[24px] font-bold text-text-brand">+{maxReward}°</p>
          </div>
          <ul className="flex flex-col gap-[14px]">
            {missions.map((mission) => (
              <MissionRow
                key={mission.id}
                mission={mission}
                title={missionTitle(mission, reviewCount)}
                needsSaved={mission.id === 'review' && reviewCount === 0}
              />
            ))}
          </ul>
        </div>
        <p className="mt-[18px] pl-md text-[14px] leading-[20px] font-medium text-text-on-brand">학습하면 미션 진행도가 자동으로 올라가요.</p>
      </section>
    </Overlay>
  )
}

type RowProps = {
  mission: Mission
  title: string
  needsSaved: boolean
}

function MissionRow({ mission, title, needsSaved }: RowProps) {
  const achieved = isMissionAchieved(mission)
  const showProgress = !achieved && mission.target > 1
  const checkClass = achieved ? 'bg-bg-brand' : 'bg-bg-surface-raised'
  return (
    <li className="flex items-center gap-sm leading-[1.2]">
      <span className={`flex size-[23px] shrink-0 items-center justify-center rounded-full text-[14px] font-bold text-bg-surface ${checkClass}`} aria-hidden="true">
        {achieved ? '✓' : ''}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex items-center gap-xs text-[14px] font-medium text-text-primary">
          {title}
          {showProgress && (
            <span className="text-[13px] text-text-tertiary">
              {mission.progress}/{mission.target}
            </span>
          )}
          <span className="sr-only">{achieved ? '달성' : '진행 중'}</span>
        </span>
        {needsSaved && <span className="text-[12px] text-text-tertiary">학습 중 표현을 저장하면 시작할 수 있어요</span>}
      </span>
      <span className="shrink-0 text-[14px] font-bold text-text-brand">+{MISSION_REWARD}°</span>
    </li>
  )
}
