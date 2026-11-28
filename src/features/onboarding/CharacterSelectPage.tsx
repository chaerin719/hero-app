// 01-3 캐릭터 선택. 선택 작품의 캐릭터만 보이고, 선택 후 닉네임(01-4).
// 기준: 명세 03.1 01-3, Figma node 9-1732, E01(잘못된 작품 ID면 01-2로).
// TODO(5-1): 캐릭터 이미지, 고객 결정 2(캐릭터 목록 불일치).

import { useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { Button } from '@/components/ui/Button'
import { Screen } from '@/components/ui/Screen'
import { SelectCard } from '@/components/ui/SelectCard'
import { charactersOf } from '@/data/content'
import { PATHS } from '@/lib/paths'

export function CharacterSelectPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const animeId = params.get('anime') ?? ''
  const characters = charactersOf(animeId)
  const [characterId, setCharacterId] = useState<string | null>(null)

  if (characters.length === 0) {
    return <Navigate to={PATHS.anime} replace />
  }

  function handleBack() {
    navigate(PATHS.anime)
  }
  function handleNext() {
    if (characterId === null) {
      return
    }
    navigate(`${PATHS.nickname}?anime=${animeId}&character=${characterId}`)
  }

  return (
    <Screen screenId="01-3" title="함께할 캐릭터를 골라 주세요" onBack={handleBack}>
      <div className="grid grid-cols-2 gap-sm">
        {characters.map((character) => (
          <SelectCard
            key={character.id}
            value={character.id}
            title={character.nameKo}
            subtitle={character.nameJa}
            selected={characterId === character.id}
            onSelect={setCharacterId}
          />
        ))}
      </div>
      <Button block className="mt-xl" disabled={characterId === null} onClick={handleNext}>
        다음
      </Button>
    </Screen>
  )
}
