// 07-1 마이페이지. 프로필·현재 플랜·토큰, 알림(07-2)·학습(07-3)·구독(07-4) 설정 진입.
// 기준: 명세 03.7 07-1, Figma node 9-3081.

import { useNavigate } from 'react-router'
import { Card, ListRow } from '@/components/ui/Card'
import { Screen } from '@/components/ui/Screen'
import { characterName } from '@/data/content'
import { planConfig } from '@/domain/plan'
import { PATHS } from '@/lib/paths'
import { useHeroStore } from '@/lib/store'

export function MyPage() {
  const navigate = useNavigate()
  const user = useHeroStore((store) => store.user)
  const wallet = useHeroStore((store) => store.wallet)
  if (user === null) {
    return null
  }

  function open(path: string) {
    navigate(path)
  }

  return (
    <Screen screenId="07-1" title="마이페이지">
      <Card>
        <p className="text-title-m font-bold">{user.nickname}</p>
        <p className="text-body-m text-text-tertiary">함께하는 캐릭터 · {characterName(user.selectedCharacterId)}</p>
      </Card>
      <div className="mt-sm grid grid-cols-2 gap-sm">
        <Card>
          <p className="text-body-m text-text-tertiary">요금제</p>
          <p className="text-title-s font-bold text-text-brand">{planConfig(user.planId).nameKo}</p>
        </Card>
        <Card>
          <p className="text-body-m text-text-tertiary">토큰</p>
          <p className="text-title-s font-bold">
            무료 {wallet.dailyTokens} · 추가 {wallet.monthlyTokens}
          </p>
        </Card>
      </div>
      <div className="mt-md flex flex-col gap-sm">
        <ListRow value={PATHS.notifications} title="알림 설정" onSelect={open} trailing="›" />
        <ListRow value={PATHS.learningSettings} title="학습 설정" onSelect={open} trailing="›" />
        <ListRow value={PATHS.subscription} title="구독 관리" onSelect={open} trailing="›" />
      </div>
    </Screen>
  )
}
