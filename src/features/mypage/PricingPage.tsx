// 07-5 요금제 비교. FREE/SUPER/PREMIUM 혜택 비교와 변경 확인, 상태 즉시 반영(실결제 없음).
// 기준: 명세 03.7 07-5, 06.1 요금제 표, D07, E13(현재 요금제 재선택 불가), Figma node 35-4095.
// Figma와 다르게 한 곳: SUPER 카드 강조 테두리는 '추천' 강조로 보고 지금 요금제와 무관하게 SUPER에 둔다.
// 글자 줄 높이 1.2배: Figma 'normal' 글자 상자(17px → 20 등)와 같아져 카드 높이가 맞는다(02-3·06-6과 같은 방식).
// 뒤로 = 들어온 화면(03-9의 학습 목록 · 07-4)으로 돌아간다.

import { useNavigate } from 'react-router'
import { Screen } from '@/components/ui/Screen'
import { PLANS, type PlanConfig } from '@/domain/plan'
import type { PlanId } from '@/domain/state'
import { useHeroStore } from '@/lib/store'
import { formatPrice, usePlanChange } from './PlanChangeDialog'

// 혜택 줄(Figma 35:4124 — 이름과 값 사이 공백 두 칸). note = FREE의 작은 보충 줄(35:4128).
const BENEFITS: Record<PlanId, { lines: string[]; note: string | null }> = {
  FREE: { lines: ['토큰  매일 3개', '전체 영상  무료 체험 1개', 'AI 채팅  광고 1회 → 채팅 1회'], note: '하루 최대 5회 · 누적 가능' },
  SUPER: { lines: ['토큰  매일 3개 + 월 100개', '전체 영상  하루 1개', 'AI 채팅  광고 없이 5회'], note: null },
  PREMIUM: { lines: ['토큰  매일 3개 + 월 300개', '전체 영상  무제한', 'AI 채팅  무제한'], note: null },
}

const RECOMMENDED: PlanId = 'SUPER'

type PlanCardProps = {
  plan: PlanConfig
  current: boolean
  onChoose: (planId: PlanId) => void
}

const PILL_CLASS = 'shrink-0 rounded-full border border-border-brand bg-bg-brand-subtle px-md py-xs text-caption font-medium whitespace-nowrap text-text-secondary'

function PlanCard({ plan, current, onChoose }: PlanCardProps) {
  function handleChoose() {
    onChoose(plan.planId)
  }
  const benefits = BENEFITS[plan.planId]
  const border = plan.planId === RECOMMENDED ? 'border-2 border-text-brand' : ''
  return (
    <div className={`flex w-full flex-col gap-xs rounded-lg bg-bg-surface px-md py-sm ${border}`} data-plan={plan.planId}>
      <div className="flex w-full items-center gap-xs whitespace-nowrap">
        <div className="flex min-w-0 flex-1 flex-col gap-[3px] leading-[1.2] font-bold">
          <span className="text-[17px] text-text-brand">{plan.planId}</span>
          <span className="text-[20px] text-text-primary">{formatPrice(plan.priceWon)} / 월</span>
        </div>
        {current ? (
          <span className={PILL_CLASS}>이용 중</span>
        ) : (
          <button type="button" className={PILL_CLASS} onClick={handleChoose}>
            선택
          </button>
        )}
      </div>
      <div className="flex w-full flex-col gap-[3px] leading-[1.2] text-text-secondary">
        {benefits.lines.map((line) => (
          <p key={line} className="text-[13px] font-medium whitespace-pre-wrap">
            {line}
          </p>
        ))}
        {benefits.note !== null && <p className="text-[11px]">{benefits.note}</p>}
      </div>
    </div>
  )
}

export function PricingPage() {
  const navigate = useNavigate()
  const currentPlan = useHeroStore((store) => store.user?.planId ?? 'FREE')
  const { choose, dialog } = usePlanChange()

  function handleBack() {
    navigate(-1)
  }

  return (
    <Screen screenId="07-5" title="요금제 비교" titleSize="m" onBack={handleBack}>
      <div className="flex flex-col gap-[14px] pt-xs">
        <div className="flex flex-col gap-2xs leading-[1.2]">
          <p className="text-[15px] font-medium text-text-secondary">나에게 맞는 요금제를 선택하세요</p>
          <p className="text-[13px] font-bold text-text-brand">현재 {currentPlan} 이용 중</p>
        </div>
        <div className="flex flex-col gap-[10px]">
          {PLANS.map((plan) => (
            <PlanCard key={plan.planId} plan={plan} current={plan.planId === currentPlan} onChoose={choose} />
          ))}
        </div>
        <div className="flex flex-col gap-2xs leading-[1.2]">
          <p className="text-[14px] font-bold text-text-primary">모든 요금제 공통</p>
          <p className="text-[13px] text-text-secondary">클립·명대사 각각 토큰 1개 · 복습/랭킹 이용 가능</p>
        </div>
      </div>
      {dialog}
    </Screen>
  )
}
