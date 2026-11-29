// 캐릭터 순위 목록: 05-1 랭킹 전체와 05-3 주간 결과 상위 3개가 같이 쓴다.
// 기준: Figma Ranking Row(1:360 — 막대 = 1위 대비 주간 기여 비율), 05-1(9:2704~9:2708), 05-3(35:3895 Top 3, 행 사이 6px).

import { RankingRow } from '@/components/ui/RankingRow'
import { findAnime, findCharacter } from '@/data/content'
import type { CharacterRank } from '@/domain/ranking'
import { formatGain } from '@/lib/format'

type Props = {
  ranked: CharacterRank[]
  myCharacterId: string
  gapClass: string
}

export function CharacterRankingList({ ranked, myCharacterId, gapClass }: Props) {
  const topScore = ranked[0]?.score ?? 0
  return (
    <ol className={`flex w-full flex-col ${gapClass}`}>
      {ranked.map((entry, index) => (
        <CharacterRankingItem key={entry.characterId} entry={entry} rank={index + 1} topScore={topScore} myCharacterId={myCharacterId} />
      ))}
    </ol>
  )
}

type ItemProps = {
  entry: CharacterRank
  rank: number
  topScore: number
  myCharacterId: string
}

function CharacterRankingItem({ entry, rank, topScore, myCharacterId }: ItemProps) {
  const character = findCharacter(entry.characterId)
  const anime = character === undefined ? undefined : findAnime(character.animeId)
  const ratio = topScore > 0 ? entry.score / topScore : 0
  return (
    <RankingRow
      rank={rank}
      name={character?.nameKo ?? entry.characterId}
      subtitle={anime?.titleKo ?? ''}
      scoreText={formatGain(entry.score)}
      ratio={ratio}
      avatar={character?.avatarImage ?? null}
      highlighted={entry.characterId === myCharacterId}
    />
  )
}
