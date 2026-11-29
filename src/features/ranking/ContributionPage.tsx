// 05-2 나의 기여도. 선택 캐릭터 그룹 안 개인 주간 호감도·순위, 이번 주 기여한 요일, 기여 내역(누적 호감도와 구분).
// 기준: 명세 03.5 05-2(0점이면 0 표시), 07.1 개인 기여도 랭킹, D12(순위 규칙은 domain/ranking), Figma node 9-2718.
// Figma와 다른 곳: 기여 내역에 'AI 채팅' 줄을 더함(채팅 +5°도 주간 점수, 05.1). 막대 = 가장 큰 묶음 대비 비율.

import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/Button'
import { FallbackImage } from '@/components/ui/FallbackImage'
import { Screen } from '@/components/ui/Screen'
import { findCharacter } from '@/data/content'
import { CONTRIBUTION_CATEGORIES, contributionBreakdown, contributionDays, type ContributionCategory } from '@/domain/ranking'
import { kstDateKey, kstWeekKey, shiftDateKey } from '@/domain/time'
import { formatGain } from '@/lib/format'
import { withParticle } from '@/lib/korean'
import { PATHS } from '@/lib/paths'
import { myContribution } from '@/lib/selectors'
import { useHeroStore } from '@/lib/store'
import { useNow } from '@/lib/useNow'

const WEEKDAY_LABELS = ['월', '화', '수', '목', '금', '토', '일']

const CATEGORY_LABELS: Record<ContributionCategory, string> = {
  learning: '영상·명대사 학습',
  mission: '일일 미션',
  review: '오늘의 복습',
  chat: 'AI 채팅',
}

export function ContributionPage() {
  const navigate = useNavigate()
  const now = useNow()
  const state = useHeroStore()
  const user = state.user
  if (user === null) {
    return null
  }
  const characterId = user.selectedCharacterId
  const character = findCharacter(characterId)
  const weekKey = kstWeekKey(now)
  const mine = myContribution(state, characterId, now)
  const breakdown = contributionBreakdown(state.ledger, characterId, weekKey)
  const days = contributionDays(state.ledger, characterId, weekKey)
  const today = kstDateKey(now)
  const largest = Math.max(...CONTRIBUTION_CATEGORIES.map((category) => breakdown[category]))
  const rankLine = mine.score > 0 ? `이번 주 호감도 · 전체 ${mine.rank}위` : '이번 주 호감도 · 아직 기여가 없어요'

  function handleBack() {
    navigate(PATHS.ranking)
  }
  function openLearn() {
    navigate(PATHS.learn)
  }

  return (
    <Screen
      screenId="05-2"
      title="나의 기여도"
      titleSize="m"
      onBack={handleBack}
      footer={
        <Button block onClick={openLearn}>
          학습하고 기여도 올리기
        </Button>
      }
    >
      <div className="flex flex-col items-center gap-sm pt-[4px]">
        <div className="flex flex-col items-center gap-[2px] whitespace-nowrap">
          <span className="size-24 overflow-hidden rounded-full border-4 border-border-default shadow-glow">
            <FallbackImage src={character?.avatarImage ?? null} alt="" className="size-full object-cover" fallback={null} />
          </span>
          <p className="text-title-s font-medium text-text-secondary">{withParticle(character?.nameKo ?? '', '를', '을')} 응원 중</p>
          <p className="text-[56px] leading-[64px] font-bold text-text-brand tabular-nums">{formatGain(mine.score)}°</p>
          <p className="text-body-m text-text-secondary">{rankLine}</p>
        </div>

        <ol className="flex w-full items-start justify-between rounded-xl border border-border-default bg-bg-surface p-md" aria-label="이번 주 기여한 날">
          {WEEKDAY_LABELS.map((label, index) => (
            <WeekdayMark key={label} label={label} dateKey={shiftDateKey(weekKey, index)} today={today} days={days} />
          ))}
        </ol>

        <div className="flex w-full items-start justify-between font-medium whitespace-nowrap">
          <h2 className="text-title-s text-text-primary">기여 내역</h2>
          <span className="text-caption text-text-secondary">이번 주</span>
        </div>
        <ul className="flex w-full flex-col gap-sm">
          {CONTRIBUTION_CATEGORIES.map((category) => (
            <ContributionRow key={category} label={CATEGORY_LABELS[category]} amount={breakdown[category]} largest={largest} />
          ))}
        </ul>
      </div>
    </Screen>
  )
}

type WeekdayProps = {
  label: string
  dateKey: string
  today: string
  days: Set<string>
}

function WeekdayMark({ label, dateKey, today, days }: WeekdayProps) {
  const contributed = days.has(dateKey)
  const labelClass = dateKey === today ? 'text-text-brand' : 'text-text-secondary'
  return (
    <li className="flex flex-col items-center gap-2xs">
      <span className={`text-caption font-medium ${labelClass}`}>{label}</span>
      {contributed ? (
        <span className="flex size-[30px] items-center justify-center rounded-full bg-bg-brand text-label-m font-bold text-text-on-brand" aria-label="기여함">
          ✓
        </span>
      ) : (
        <span className="size-[30px] rounded-full bg-bg-overlay" aria-label="기여 없음" />
      )}
    </li>
  )
}

type RowProps = {
  label: string
  amount: number
  largest: number
}

function ContributionRow({ label, amount, largest }: RowProps) {
  const fillPercent = largest > 0 ? (amount / largest) * 100 : 0
  return (
    <li className="flex flex-col gap-xs rounded-lg border border-border-default bg-bg-surface px-md py-sm">
      <span className="flex items-start justify-between whitespace-nowrap">
        <span className="text-body-l text-text-primary">{label}</span>
        <span className="text-label-l font-bold text-text-brand tabular-nums">{formatGain(amount)}°</span>
      </span>
      <span className="h-2 w-full overflow-hidden rounded-[4px] bg-bg-overlay">
        {fillPercent > 0 && <span className="block h-full bg-bg-brand" style={{ width: `${fillPercent}%` }} />}
      </span>
    </li>
  )
}
