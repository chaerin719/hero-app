// 01-2 애니 선택. 작품 카드 선택 → 다음(01-3). 미선택이면 다음 비활성(E01).
// 기준: 명세 03.1 01-2, Figma node 9-1684. 선택 값은 주소(?anime=)로 넘겨 새로고침에도 유지한다.
// TODO(5-1): 작품 표지 이미지·이미지 실패 대체.

import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/Button'
import { Screen } from '@/components/ui/Screen'
import { SelectCard } from '@/components/ui/SelectCard'
import { ANIME } from '@/data/content'
import { PATHS } from '@/lib/paths'

export function AnimeSelectPage() {
  const navigate = useNavigate()
  const [animeId, setAnimeId] = useState<string | null>(null)

  function handleBack() {
    navigate(PATHS.start)
  }
  function handleNext() {
    if (animeId === null) {
      return
    }
    navigate(`${PATHS.character}?anime=${animeId}`)
  }

  return (
    <Screen screenId="01-2" title="어떤 애니를 좋아하세요?" onBack={handleBack}>
      <div className="grid grid-cols-2 gap-sm">
        {ANIME.map((anime) => (
          <SelectCard
            key={anime.id}
            value={anime.id}
            title={anime.titleKo}
            subtitle={anime.titleJa}
            selected={animeId === anime.id}
            disabled={!anime.active}
            onSelect={setAnimeId}
          />
        ))}
      </div>
      <Button block className="mt-xl" disabled={animeId === null} onClick={handleNext}>
        다음
      </Button>
    </Screen>
  )
}
