// 03-1 학습하기. 보유 토큰 확인, 영상 학습(03-2) 또는 명대사 학습(03-5) 선택.
// 기준: 명세 03.3 03-1, Figma node 9-1932.
// TODO(5-2): Figma 카드 디자인.

import { useNavigate } from 'react-router'
import { Card, ListRow } from '@/components/ui/Card'
import { Screen } from '@/components/ui/Screen'
import { ownedTokens } from '@/domain/session'
import { PATHS } from '@/lib/paths'
import { useHeroStore } from '@/lib/store'

export function LearnPage() {
  const navigate = useNavigate()
  const wallet = useHeroStore((store) => store.wallet)

  function openVideo() {
    navigate(PATHS.video)
  }
  function openScript() {
    navigate(PATHS.script)
  }

  return (
    <Screen screenId="03-1" title="학습하기">
      <Card className="flex items-center justify-between">
        <span className="text-body-m text-text-tertiary">보유 토큰</span>
        <span className="text-title-m font-bold text-text-brand">{ownedTokens(wallet)}개</span>
      </Card>
      <div className="mt-md flex flex-col gap-sm">
        <ListRow title="영상 학습" subtitle="회차 전체 보기 또는 클립" onSelect={openVideo} trailing="›" />
        <ListRow title="명대사 학습" subtitle="캐릭터 명대사로 표현 익히기" onSelect={openScript} trailing="›" />
      </div>
    </Screen>
  )
}
