// 07-4 구독 관리. 현재 플랜과 요금제 비교(07-5) 이동. 네트워크 결제 없음.
// 기준: 명세 03.7 07-4, Figma node 9-3205.

import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Screen } from '@/components/ui/Screen'
import { planConfig } from '@/domain/plan'
import { PATHS } from '@/lib/paths'
import { useHeroStore } from '@/lib/store'

export function SubscriptionPage() {
  const navigate = useNavigate()
  const planId = useHeroStore((store) => store.user?.planId ?? 'FREE')
  const plan = planConfig(planId)

  function handleBack() {
    navigate(PATHS.mypage)
  }
  function openPricing() {
    navigate(PATHS.pricing)
  }

  return (
    <Screen screenId="07-4" title="구독 관리" onBack={handleBack}>
      <Card>
        <p className="text-body-m text-text-tertiary">현재 요금제</p>
        <p className="text-title-l font-bold text-text-brand">{plan.nameKo}</p>
        <p className="text-body-m">월 {plan.priceWon.toLocaleString()}원</p>
      </Card>
      <Button block className="mt-xl" onClick={openPricing}>
        요금제 비교
      </Button>
    </Screen>
  )
}
