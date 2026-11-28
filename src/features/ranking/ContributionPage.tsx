// 05-2 나의 기여도. 선택 캐릭터 안의 개인 주간 호감도·순위(누적 호감도와 구분).
// 기준: 명세 03.5 05-2(0점이면 0 표시), 07.1 개인 기여도 랭킹, Figma node 9-2718.
// TODO(5-8): 활동 내역, D12 동점 규칙.

import { useNavigate } from 'react-router'
import { Card } from '@/components/ui/Card'
import { Screen } from '@/components/ui/Screen'
import { characterName } from '@/data/content'
import { DUMMY_PARTICIPANTS } from '@/data/ranking'
import { weeklyAffinity } from '@/domain/affinity'
import { kstWeekKey } from '@/domain/time'
import { PATHS } from '@/lib/paths'
import { useHeroStore } from '@/lib/store'
import { useNow } from '@/lib/useNow'

type Entry = {
  id: string
  nickname: string
  score: number
  isMe: boolean
}

export function ContributionPage() {
  const navigate = useNavigate()
  const now = useNow()
  const user = useHeroStore((store) => store.user)
  const ledger = useHeroStore((store) => store.ledger)
  if (user === null) {
    return null
  }
  const characterId = user.selectedCharacterId
  const myScore = weeklyAffinity(ledger, characterId, kstWeekKey(now))
  const entries: Entry[] = DUMMY_PARTICIPANTS.filter((participant) => participant.characterId === characterId).map(toEntry)
  entries.push({ id: user.id, nickname: user.nickname, score: myScore, isMe: true })
  entries.sort((left, right) => right.score - left.score)
  const myRank = entries.findIndex((entry) => entry.isMe) + 1

  function handleBack() {
    navigate(PATHS.ranking)
  }

  return (
    <Screen screenId="05-2" title={`${characterName(characterId)} 기여도`} onBack={handleBack}>
      <Card className="flex items-center justify-between">
        <span className="text-body-m text-text-tertiary">이번 주 내 호감도</span>
        <span className="text-title-m font-bold">
          {myScore}° · {myRank}위
        </span>
      </Card>
      <ol className="mt-md flex flex-col gap-xs">
        {entries.map((entry, index) => (
          <li key={entry.id} className={`flex items-center gap-sm rounded-lg p-sm ${entry.isMe ? 'bg-bg-brand-subtle' : 'bg-bg-surface'}`}>
            <span className="w-8 text-title-s font-bold">{index + 1}</span>
            <span className="flex-1 text-label-l">{entry.isMe ? `${entry.nickname} (나)` : entry.nickname}</span>
            <span className="text-label-m tabular-nums">{entry.score.toLocaleString()}°</span>
          </li>
        ))}
      </ol>
    </Screen>
  )
}

function toEntry(participant: (typeof DUMMY_PARTICIPANTS)[number]): Entry {
  return { id: participant.id, nickname: participant.nickname, score: participant.weeklyScore, isMe: false }
}
