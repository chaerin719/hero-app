// 05-1 랭킹. 주간 캐릭터 합산 호감도(더미 + 로컬 분리 합산), 마감 카운트다운, 나의 기여도(05-2) 진입.
// 기준: 명세 03.5 05-1, 07.1(카운트다운은 KST 다음 월요일 00:00까지), Figma node 9-2681.
// TODO(5-8): Figma 순위 카드 디자인, D12 동점 표시.

import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Screen } from '@/components/ui/Screen'
import { characterName } from '@/data/content'
import { dummyWeeklyScores } from '@/data/ranking'
import { weeklyCharacterTotals } from '@/domain/periods'
import { kstWeekKey, nextKstWeekStartMs } from '@/domain/time'
import { PATHS } from '@/lib/paths'
import { useHeroStore } from '@/lib/store'
import { useNow } from '@/lib/useNow'

function formatRemaining(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000))
  const days = Math.floor(totalSec / 86400)
  const hours = Math.floor((totalSec % 86400) / 3600)
  const minutes = Math.floor((totalSec % 3600) / 60)
  const seconds = totalSec % 60
  const clock = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
  if (days > 0) {
    return `${days}일 ${clock}`
  }
  return clock
}

export function RankingPage() {
  const navigate = useNavigate()
  const now = useNow()
  const state = useHeroStore()
  const totals = weeklyCharacterTotals(state, kstWeekKey(now), dummyWeeklyScores())
  const ranked = Object.entries(totals).sort((left, right) => right[1] - left[1])

  function openContribution() {
    navigate(PATHS.contribution)
  }

  return (
    <Screen screenId="05-1" title="주간 랭킹">
      <Card className="flex items-center justify-between">
        <span className="text-body-m text-text-tertiary">마감까지</span>
        <span className="text-title-m font-bold tabular-nums" aria-live="polite">
          {formatRemaining(nextKstWeekStartMs(now) - now)}
        </span>
      </Card>
      <ol className="mt-md flex flex-col gap-xs">
        {ranked.map(([characterId, score], index) => (
          <li key={characterId} className="flex items-center gap-sm rounded-lg bg-bg-surface p-sm">
            <span className="w-8 text-title-s font-bold text-text-brand">{index + 1}</span>
            <span className="flex-1 text-label-l">{characterName(characterId)}</span>
            <span className="text-label-m tabular-nums">{score.toLocaleString()}°</span>
          </li>
        ))}
      </ol>
      <Button block className="mt-xl" onClick={openContribution}>
        나의 기여도
      </Button>
    </Screen>
  )
}
