// 05-3 주간 랭킹 결과. 마감된 순위 상위 3개, 캐릭터 우승, 개인 순위 보상 안내 → 확인 → 홈(01-6 우승 로딩).
// 기준: 명세 03.5 05-3(이전 주 기록 사용, 수령·새로고침 중복 지급 금지), 02장 랭킹 흐름, D08·D13, Figma node 35-3855.
// 주 경계를 넘으면 syncPeriods가 스냅샷·보상 지급과 함께 weeklyResult를 pending으로 바꾸고, app/AppShell이 어느 화면에서든 띄운다.
// 보상은 마감 때 이미 원장에 들어가 있다(D08 자동 지급) — 이 창은 결과를 보여 줄 뿐이라 확인을 몇 번 눌러도 지급이 없다.
// Figma와 다른 곳: 제목·설명의 '이번 주'를 '지난주'로(이 창은 주가 끝난 뒤, 며칠 뒤 접속해도 뜬다),
// 보상 상자 아래 줄에 내 순위·받은 보상을 더함(D13 개인 보상 문구 — 고객 확정 전 안).

import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/Button'
import { CenterDialog, DialogHeading } from '@/components/ui/CenterDialog'
import { characterName } from '@/data/content'
import { RANK_REWARDS, rankCharacters } from '@/domain/ranking'
import type { MyWeeklyResult } from '@/domain/state'
import { formatGain } from '@/lib/format'
import { withParticle } from '@/lib/korean'
import { PATHS } from '@/lib/paths'
import { useHeroStore } from '@/lib/store'
import { CharacterRankingList } from './CharacterRankingList'

const TOP_COUNT = 3

export function WeeklyResultModal() {
  const navigate = useNavigate()
  const weeklyResult = useHeroStore((store) => store.weeklyResult)
  const snapshots = useHeroStore((store) => store.weeklySnapshots)
  const user = useHeroStore((store) => store.user)
  const acknowledge = useHeroStore((store) => store.acknowledgeWeeklyResult)
  if (weeklyResult.kind !== 'pending' || user === null) {
    return null
  }
  const snapshot = snapshots.find((item) => item.weekKey === weeklyResult.weekKey)
  if (snapshot === undefined) {
    return null
  }
  const myCharacterId = user.selectedCharacterId
  const ranked = rankCharacters(snapshot.characterTotals).slice(0, TOP_COUNT)
  const mine = snapshot.myResults.find((result) => result.characterId === myCharacterId)

  function confirm() {
    acknowledge()
    navigate(PATHS.home)
  }

  return (
    <CenterDialog screenId="05-3" label="지난주 랭킹 결과" width="wide">
      <DialogHeading
        title="지난주 랭킹 결과"
        description={`${withParticle(characterName(snapshot.winnerCharacterId), '가', '이')} 지난주 1위를 차지했어요!`}
        compact
      />
      <CharacterRankingList ranked={ranked} myCharacterId={myCharacterId} gapClass="gap-[6px]" />
      <div className="flex w-full flex-col gap-xs rounded-[12px] bg-bg-base p-sm leading-[1.2]">
        <p className="text-[14px] font-bold text-text-primary">순위별 개인 호감도 보상</p>
        <p className="flex justify-between text-[13px] font-bold whitespace-nowrap text-text-brand">
          {RANK_REWARDS.map((amount, index) => (
            <span key={amount}>
              {index + 1}위 +{amount}°
            </span>
          ))}
        </p>
        <p className="text-[14px] font-medium text-text-secondary">{myScoreLine(mine)}</p>
        <p className="text-[14px] font-bold text-text-primary">{myRewardLine(mine)}</p>
      </div>
      <Button block onClick={confirm}>
        확인
      </Button>
    </CenterDialog>
  )
}

function myScoreLine(mine: MyWeeklyResult | undefined): string {
  if (mine === undefined) {
    return '나의 주간 호감도 0°'
  }
  return `나의 주간 호감도 ${formatGain(mine.score)}° · 기여도 ${mine.rank}위`
}

function myRewardLine(mine: MyWeeklyResult | undefined): string {
  if (mine === undefined) {
    return '이번 주에 학습하면 순위 보상에 도전할 수 있어요.'
  }
  if (mine.reward > 0) {
    return `순위 보상 +${mine.reward}°를 받았어요.`
  }
  return `${TOP_COUNT}위 안에 들면 보상을 받아요.`
}
