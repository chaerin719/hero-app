// 05-3 주간 랭킹 결과. 마감된 순위, 캐릭터 우승, 개인 순위 보상 안내 → 확인 → 홈(01-6 우승 로딩).
// 기준: 명세 03.5 05-3, 02장 랭킹 흐름(마감 시 05-3 → 다음 실행 시 01-6), Figma node 35-3855.
// 주 경계를 넘으면 syncPeriods가 weeklyResult를 pending으로 바꾸고, app/AppShell이 어느 화면에서든 띄운다.
// TODO(5-8): 개인 순위 보상 문구(D13), 수령 중복 방지 표시.

import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { characterName } from '@/data/content'
import { PATHS } from '@/lib/paths'
import { useHeroStore } from '@/lib/store'

export function WeeklyResultModal() {
  const navigate = useNavigate()
  const weeklyResult = useHeroStore((store) => store.weeklyResult)
  const snapshots = useHeroStore((store) => store.weeklySnapshots)
  const acknowledge = useHeroStore((store) => store.acknowledgeWeeklyResult)
  if (weeklyResult.kind !== 'pending') {
    return null
  }
  const snapshot = snapshots.find((item) => item.weekKey === weeklyResult.weekKey)
  if (snapshot === undefined) {
    return null
  }
  const ranked = Object.entries(snapshot.characterTotals).sort((left, right) => right[1] - left[1])

  function confirm() {
    acknowledge()
    navigate(PATHS.home)
  }

  return (
    <Modal screenId="05-3" title="이번 주 랭킹 결과">
      <p className="text-body-l">
        우승: <strong>{characterName(snapshot.winnerCharacterId)}</strong>
      </p>
      <ol className="mt-sm flex flex-col gap-2xs">
        {ranked.slice(0, 3).map(([characterId, score], index) => (
          <li key={characterId} className="flex justify-between text-body-m">
            <span>
              {index + 1}. {characterName(characterId)}
            </span>
            <span className="tabular-nums">{score.toLocaleString()}°</span>
          </li>
        ))}
      </ol>
      <Button block className="mt-xl" onClick={confirm}>
        확인
      </Button>
    </Modal>
  )
}
