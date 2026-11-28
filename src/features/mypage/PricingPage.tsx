// 07-5 요금제 비교. FREE/SUPER/PREMIUM 혜택 비교와 변경 확인, 상태 즉시 반영(실결제 없음).
// 기준: 명세 03.7 07-5, 06.1 요금제 표, D07, E13(현재 플랜 재선택 불가), Figma node 35-4095.
// TODO(5-6): Figma 표 디자인, 시뮬레이션 표기 방식 결정(명세 06.1 '시뮬레이션임을 명시' vs plan.md 데모 장치 비노출).

import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Screen } from '@/components/ui/Screen'
import { PLANS, planConfig, type PlanConfig } from '@/domain/plan'
import type { PlanId } from '@/domain/state'
import { PATHS } from '@/lib/paths'
import { useHeroStore } from '@/lib/store'

const BENEFITS: Record<PlanId, string[]> = {
  FREE: ['무료 토큰 매일 3개', '전체 영상 최초 1회 무료 체험', 'AI 채팅: 광고 보고 1회(하루 5번)'],
  SUPER: ['무료 토큰 매일 3개 + 월 100개', '전체 영상 하루 1개', 'AI 채팅 매일 5회, 광고 없음'],
  PREMIUM: ['무료 토큰 매일 3개 + 월 300개', '전체 영상 무제한', 'AI 채팅 무제한'],
}

type Dialog = { kind: 'none' } | { kind: 'confirm'; planId: PlanId } | { kind: 'done'; planId: PlanId; grantedTokens: number }

type PlanCardProps = {
  plan: PlanConfig
  current: boolean
  onChoose: (planId: PlanId) => void
}

function PlanCard({ plan, current, onChoose }: PlanCardProps) {
  function handleChoose() {
    onChoose(plan.planId)
  }
  return (
    <div className={`rounded-lg border-2 bg-bg-surface p-md ${current ? 'border-border-brand' : 'border-transparent'}`}>
      <div className="flex items-baseline justify-between">
        <span className="text-title-s font-bold">{plan.nameKo}</span>
        <span className="text-label-m">월 {plan.priceWon.toLocaleString()}원</span>
      </div>
      <ul className="mt-xs list-disc pl-md text-body-m text-text-secondary">
        {BENEFITS[plan.planId].map((benefit) => (
          <li key={benefit}>{benefit}</li>
        ))}
      </ul>
      <Button block variant={current ? 'secondary' : 'primary'} disabled={current} className="mt-sm" onClick={handleChoose}>
        {current ? '현재 요금제' : '이 요금제로 변경'}
      </Button>
    </div>
  )
}

export function PricingPage() {
  const navigate = useNavigate()
  const currentPlan = useHeroStore((store) => store.user?.planId ?? 'FREE')
  const changePlan = useHeroStore((store) => store.changePlan)
  const [dialog, setDialog] = useState<Dialog>({ kind: 'none' })

  function handleBack() {
    navigate(-1)
  }
  function choose(planId: PlanId) {
    setDialog({ kind: 'confirm', planId })
  }
  function close() {
    setDialog({ kind: 'none' })
  }
  function confirm() {
    if (dialog.kind !== 'confirm') {
      return
    }
    const result = changePlan(dialog.planId)
    if (result.kind === 'changed') {
      setDialog({ kind: 'done', planId: dialog.planId, grantedTokens: result.grantedTokens })
      return
    }
    close()
  }
  function openMypage() {
    navigate(PATHS.mypage)
  }

  return (
    <Screen screenId="07-5" title="요금제" onBack={handleBack}>
      <div className="flex flex-col gap-sm">
        {PLANS.map((plan) => (
          <PlanCard key={plan.planId} plan={plan} current={plan.planId === currentPlan} onChoose={choose} />
        ))}
      </div>
      {dialog.kind === 'confirm' && (
        <Modal screenId="07-5-confirm" title={`${planConfig(dialog.planId).nameKo}로 바꿀까요?`} onDismiss={close}>
          <p className="text-body-l">월 {planConfig(dialog.planId).priceWon.toLocaleString()}원</p>
          <div className="mt-xl flex gap-sm">
            <Button variant="secondary" block onClick={close}>
              취소
            </Button>
            <Button block onClick={confirm}>
              변경
            </Button>
          </div>
        </Modal>
      )}
      {dialog.kind === 'done' && (
        <Modal screenId="07-5-done" title={`${planConfig(dialog.planId).nameKo} 이용을 시작했어요`} onDismiss={close}>
          {dialog.grantedTokens > 0 && <p className="text-body-l">이번 달 추가 토큰 +{dialog.grantedTokens}개</p>}
          <Button block className="mt-xl" onClick={openMypage}>
            확인
          </Button>
        </Modal>
      )}
    </Screen>
  )
}
