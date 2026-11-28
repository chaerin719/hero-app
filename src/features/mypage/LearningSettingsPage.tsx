// 07-3 학습 설정. 캐릭터 변경(과거 진행 데이터 보존)과 표시 설정(읽기·한국어 뜻).
// 기준: 명세 03.7 07-3, D06, QA Q19, Figma node 9-3168.
// TODO(5-6): 작품 변경, D06 진행 중 세션 처리.

import { useNavigate } from 'react-router'
import { Screen } from '@/components/ui/Screen'
import { SelectCard } from '@/components/ui/SelectCard'
import { Toggle } from '@/components/ui/Toggle'
import { charactersOf } from '@/data/content'
import { PATHS } from '@/lib/paths'
import { useHeroStore } from '@/lib/store'

export function LearningSettingsPage() {
  const navigate = useNavigate()
  const user = useHeroStore((store) => store.user)
  const settings = useHeroStore((store) => store.settings)
  const selectCharacter = useHeroStore((store) => store.selectCharacter)
  const setDisplay = useHeroStore((store) => store.setDisplay)
  if (user === null) {
    return null
  }
  const animeId = user.selectedAnimeId

  function handleBack() {
    navigate(PATHS.mypage)
  }
  function choose(characterId: string) {
    selectCharacter(animeId, characterId)
  }
  function setReading(value: boolean) {
    setDisplay('showReading', value)
  }
  function setKorean(value: boolean) {
    setDisplay('showKorean', value)
  }

  return (
    <Screen screenId="07-3" title="학습 설정" onBack={handleBack}>
      <h2 className="mb-xs text-label-l font-bold">캐릭터</h2>
      <div className="grid grid-cols-3 gap-xs">
        {charactersOf(animeId).map((character) => (
          <SelectCard
            key={character.id}
            value={character.id}
            title={character.nameKo}
            selected={user.selectedCharacterId === character.id}
            disabled={!character.selectable}
            onSelect={choose}
          />
        ))}
      </div>
      <h2 className="mt-xl mb-xs text-label-l font-bold">표시</h2>
      <div className="flex flex-col gap-sm">
        <Toggle label="읽기(히라가나) 보기" checked={settings.showReading} onChange={setReading} />
        <Toggle label="한국어 뜻 보기" checked={settings.showKorean} onChange={setKorean} />
      </div>
    </Screen>
  )
}
