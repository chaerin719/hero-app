// 02-3 레벨업. 호감도 지급 후 진급이 있으면 홈에서 띄운다(다단계는 최종 레벨 하나).
// 기준: 명세 03.2 02-3, 05.2, E11, Figma node 35-3264. 대기 상태는 domain/affinity의 levelUp.
// TODO(5-3): 새 배경 해금 안내 문구·디자인.

import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { backgroundOf, levelProgress } from '@/domain/level'
import { totalAffinity } from '@/domain/affinity'
import { useHeroStore } from '@/lib/store'

export function LevelUpModal() {
  const levelUp = useHeroStore((store) => store.levelUp)
  const ledger = useHeroStore((store) => store.ledger)
  const acknowledge = useHeroStore((store) => store.acknowledgeLevelUp)
  if (levelUp.kind !== 'pending') {
    return null
  }
  const progress = levelProgress(totalAffinity(ledger, levelUp.characterId))
  const unlocked = backgroundOf(levelUp.level) !== backgroundOf(levelUp.level - 1)
  const nextText = progress.nextThreshold === null ? '최고 레벨이에요' : `다음 목표 ${progress.nextThreshold}°`

  return (
    <Modal screenId="02-3" title={`Lv.${levelUp.level} 달성!`}>
      <p className="text-body-l">{nextText}</p>
      {unlocked && <p className="mt-xs text-label-l text-text-accent">새 배경이 열렸어요</p>}
      <Button block className="mt-xl" onClick={acknowledge}>
        확인
      </Button>
    </Modal>
  )
}
