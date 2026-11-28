// 03-10 학습 완료. 보상(+50° · +10° · 이미 완료 0°)과 누적 호감도, 다음 학습/홈.
// 기준: 명세 03.3 03-10(완료 이벤트 idempotent, 진급 시 02-3은 홈에서), Figma node 35-3772.

import { Navigate, useLocation, useNavigate, useParams } from 'react-router'
import { Button } from '@/components/ui/Button'
import { Screen } from '@/components/ui/Screen'
import { totalAffinity } from '@/domain/affinity'
import { findSession } from '@/domain/session'
import { PATHS } from '@/lib/paths'
import { useHeroStore } from '@/lib/store'
import type { ResultState } from './SessionPage'

function rewardOf(state: unknown): number {
  if (typeof state === 'object' && state !== null && 'rewardAmount' in state) {
    const amount = (state as ResultState).rewardAmount
    return amount
  }
  return 0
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
  const reward = rewardOf(location.state)
  const total = totalAffinity(ledger, session.characterId)

  function nextLearning() {
    navigate(PATHS.learn)
  }
  function goHome() {
    navigate(PATHS.home)
  }

  return (
    <Screen screenId="03-10">
      <div className="flex flex-col items-center gap-md pt-24 text-center">
        <p className="text-title-m font-bold">학습 완료!</p>
        <p className="text-display font-bold text-text-brand">+{reward}°</p>
        {reward === 0 && <p className="text-body-m text-text-tertiary">이미 완료한 학습이라 기본 보상은 없어요.</p>}
        <p className="text-body-l">누적 호감도 {total}°</p>
      </div>
      <div className="mt-xl flex flex-col gap-sm">
        <Button block onClick={nextLearning}>
          다음 학습
        </Button>
        <Button variant="secondary" block onClick={goHome}>
          홈으로
        </Button>
      </div>
    </Screen>
  )
}
