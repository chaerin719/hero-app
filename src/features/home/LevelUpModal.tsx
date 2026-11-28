// 02-3 레벨업. 호감도 지급 후 진급이 있으면 홈에서 띄운다(다단계는 최종 레벨 하나, E11). '확인'으로만 닫는다.
// 기준: 명세 03.2 02-3(달성 레벨·다음 목표, 새 배경 지정 레벨만 해금), 05.2, E11, D09, Figma node 35-3264
// (가운데 확인 창 틀, 레벨 배지 100px, LEVEL UP! 26px, 보상 상자, 확인 버튼). 대기 상태는 domain/affinity의 levelUp.
// 보상 상자 첫 줄: 이번에 새 배경이 열렸으면 그 이름, 아니면 다음 새 배경 레벨(Figma 'Lv.3에서 새 배경 해금'), 다 열었으면 완료 문구.

import { Button } from '@/components/ui/Button'
import { CenterDialog } from '@/components/ui/CenterDialog'
import { BACKGROUND_NAMES, characterShortName } from '@/data/content'
import { totalAffinity } from '@/domain/affinity'
import { backgroundOf, levelProgress, levelThreshold, nextBackgroundUnlock } from '@/domain/level'
import { withParticle } from '@/lib/korean'
import { useHeroStore } from '@/lib/store'

const DEGREE = new Intl.NumberFormat('ko-KR')

function unlockText(fromLevel: number, level: number): string {
  const background = backgroundOf(level)
  if (background !== backgroundOf(fromLevel)) {
    return `새 배경 '${BACKGROUND_NAMES[background]}' 해금`
  }
  const next = nextBackgroundUnlock(level)
  if (next === null) {
    return '모든 배경을 열었어요'
  }
  return `Lv.${next.minLevel}에서 새 배경 해금`
}

export function LevelUpModal() {
  const levelUp = useHeroStore((store) => store.levelUp)
  const ledger = useHeroStore((store) => store.ledger)
  const acknowledge = useHeroStore((store) => store.acknowledgeLevelUp)
  if (levelUp.kind !== 'pending') {
    return null
  }
  const affinity = totalAffinity(ledger, levelUp.characterId)
  const progress = levelProgress(affinity)
  const shortName = characterShortName(levelUp.characterId)
  let nextText = '최고 레벨이에요'
  if (progress.nextThreshold !== null) {
    nextText = `다음 레벨까지 ${DEGREE.format(progress.nextThreshold - affinity)}°`
  }

  return (
    <CenterDialog screenId="02-3" label="레벨업">
      <div className="flex size-[100px] items-center justify-center rounded-full bg-bg-surface-raised">
        <p className="text-[32px] leading-[1.2] font-bold text-text-brand">Lv.{levelUp.level}</p>
      </div>
      <div className="flex w-full flex-col gap-[6px] text-center leading-[1.2]">
        <h2 className="text-[26px] font-bold text-text-brand">LEVEL UP!</h2>
        <p className="text-[18px] font-bold text-text-primary">{withParticle(shortName, '와', '과')} 더 가까워졌어요!</p>
        <p className="text-[15px] text-text-secondary">누적 호감도 {DEGREE.format(levelThreshold(levelUp.level))}° 달성</p>
      </div>
      <div className="flex w-full flex-col gap-2xs rounded-[12px] bg-bg-base p-sm text-center leading-[1.2]">
        <p className="text-[15px] font-bold text-text-primary">{unlockText(levelUp.fromLevel, levelUp.level)}</p>
        <p className="text-[13px] text-text-secondary">{nextText}</p>
      </div>
      <Button block onClick={acknowledge}>
        확인
      </Button>
    </CenterDialog>
  )
}
