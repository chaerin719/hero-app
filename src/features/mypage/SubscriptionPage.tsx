// 07-4 구독 관리. 현재 요금제와 요금제 비교(07-5) 이동, 유료 요금제면 구독 해지(FREE로 변경). 네트워크 결제 없음.
// 기준: 명세 03.7 07-4(현재 플랜 재선택 무변경), D07(KST 달력 월 갱신), Figma node 9-3205.
// Figma와 다르게 한 곳: '결제 수단'·'구독 내역' 행은 명세에 기능이 없어 그리지 않는다(누르면 아무 일 없는 버튼 금지).
// '구독 해지는 유료 요금제 이용 시 노출돼요' 안내대로 유료 요금제에서만 '구독 해지' 행을 보인다.

import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/Button'
import { Screen } from '@/components/ui/Screen'
import { SettingsGroup, SettingsLinkRow } from '@/components/ui/SettingsList'
import { nextKstMonthStartKey } from '@/domain/time'
import { formatMonthDay } from '@/lib/format'
import { PATHS } from '@/lib/paths'
import { useHeroStore } from '@/lib/store'
import { useNow } from '@/lib/useNow'
import { planLabel, usePlanChange } from './PlanChangeDialog'

export function SubscriptionPage() {
  const navigate = useNavigate()
  const now = useNow()
  const planId = useHeroStore((store) => store.user?.planId ?? 'FREE')
  const { choose, dialog } = usePlanChange()
  const paid = planId !== 'FREE'
  const nextBilling = paid ? formatMonthDay(nextKstMonthStartKey(now)) : '—'

  function handleBack() {
    navigate(PATHS.mypage)
  }
  function openPricing() {
    navigate(PATHS.pricing)
  }
  function cancelSubscription() {
    choose('FREE')
  }

  const footer = (
    <div className="pb-[32px]">
      <Button block onClick={openPricing}>
        요금제 변경
      </Button>
    </div>
  )

  return (
    <Screen screenId="07-4" title="구독 관리" titleSize="m" onBack={handleBack} footer={footer}>
      <div className="flex flex-col gap-lg pt-xs">
        <div className="flex w-full flex-col gap-xs rounded-xl bg-gradient-to-r from-membership-from to-membership-to p-lg text-text-on-brand">
          <div className="flex w-full items-center justify-between">
            <span className="text-caption font-medium">현재 요금제</span>
            <span className="rounded-full bg-bg-surface px-sm py-2xs text-label-m font-bold text-text-brand">현재 이용 중</span>
          </div>
          <p className="text-title-l font-bold">{planLabel(planId)}</p>
          <p className="text-body-m whitespace-pre">다음 결제일  {nextBilling}</p>
        </div>
        <SettingsGroup title="요금제 관리">
          <SettingsLinkRow label="요금제 비교하기" onSelect={openPricing} />
          {paid && <SettingsLinkRow label="구독 해지" tone="danger" onSelect={cancelSubscription} />}
        </SettingsGroup>
        {!paid && <p className="text-center text-caption font-medium text-text-secondary">구독 해지는 유료 요금제 이용 시 노출돼요.</p>}
      </div>
      {dialog}
    </Screen>
  )
}
