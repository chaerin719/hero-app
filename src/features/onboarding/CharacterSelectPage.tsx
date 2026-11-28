// 01-3 캐릭터 선택. 선택 작품의 캐릭터만 보이고, 선택 후 닉네임(01-4).
// 기준: 명세 03.1 01-3, Figma node 9-1732(2열 156px, 가로 30px·세로 16px 간격), E01(잘못된 작품 ID면 01-2로).
// TODO(고객 결정 2): 캐릭터 목록 불일치 — 지금은 Figma 목록, 고죠만 선택 가능.

import { useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { ImageSelectCard } from '@/components/ui/ImageSelectCard'
import { StepScreen } from '@/components/ui/StepScreen'
import { charactersOf, findCharacter } from '@/data/content'
import { PATHS } from '@/lib/paths'

export function CharacterSelectPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const animeId = params.get('anime') ?? ''
  const characters = charactersOf(animeId)
  // 01-4에서 '이전'으로 돌아오면 고른 캐릭터를 그대로 보여 준다(같은 작품의 고를 수 있는 캐릭터일 때만).
  const returned = findCharacter(params.get('character') ?? '')
  const initial = returned !== undefined && returned.animeId === animeId && returned.selectable ? returned.id : null
  const [characterId, setCharacterId] = useState<string | null>(initial)

  if (characters.length === 0) {
    return <Navigate to={PATHS.anime} replace />
  }

  function handleBack() {
    navigate(`${PATHS.anime}?anime=${animeId}`)
  }
  function handleNext() {
    if (characterId === null) {
      return
    }
    navigate(`${PATHS.nickname}?anime=${animeId}&character=${characterId}`)
  }

  return (
    <StepScreen
      screenId="01-3"
      step={2}
      stepCount={3}
      title="캐릭터를 선택해 주세요"
      subtitle="선택한 캐릭터와 함께 일본어를 배워요"
      gap={24}
      nextLabel="다음"
      nextDisabled={characterId === null}
      onNext={handleNext}
      onBack={handleBack}
    >
      <div className="grid grid-cols-[156px_156px] justify-center gap-x-[30px] gap-y-md">
        {characters.map((character) => (
          <ImageSelectCard
            key={character.id}
            layout="tile"
            value={character.id}
            title={character.nameKo}
            subtitle={character.nameJa}
            image={character.selectImage}
            selected={characterId === character.id}
            available={character.selectable}
            onSelect={setCharacterId}
          />
        ))}
      </div>
    </StepScreen>
  )
}
