// 07-3 학습 설정. 학습 작품·캐릭터 변경(과거 진행 보존, D06)과 표시 설정(읽기·한국어 해석).
// 기준: 명세 03.7 07-3, D06, E17, QA Q19, Figma node 9-3168.
// 고를 수 있는 작품·캐릭터는 01-2·01-3과 같은 규칙(콘텐츠 표의 active·selectable), 나머지는 '출시 예정'으로 흐리게.
// Figma와 다르게 한 곳: '한국어 발음 표시'는 발음 표기 데이터가 없고, '학습 기록 초기화'는 명세에 기능이 없어 그리지 않는다.

import { useState } from 'react'
import { useNavigate } from 'react-router'
import { OptionSheet, type SheetOption } from '@/components/ui/OptionSheet'
import { Screen } from '@/components/ui/Screen'
import { SettingsGroup, SettingsLinkRow, SettingsSwitchRow } from '@/components/ui/SettingsList'
import { ANIME, characterName, charactersOf, findAnime } from '@/data/content'
import { PATHS } from '@/lib/paths'
import { useHeroStore } from '@/lib/store'

const COMING_SOON = '출시 예정'

type Sheet = { kind: 'none' } | { kind: 'anime' } | { kind: 'character' }

function animeOptions(): SheetOption[] {
  return ANIME.map((anime) => {
    return { value: anime.id, label: anime.titleKo, disabled: !anime.active, note: anime.active ? undefined : COMING_SOON }
  })
}

function characterOptions(animeId: string): SheetOption[] {
  return charactersOf(animeId).map((character) => {
    return { value: character.id, label: character.nameKo, disabled: !character.selectable, note: character.selectable ? undefined : COMING_SOON }
  })
}

export function LearningSettingsPage() {
  const navigate = useNavigate()
  const user = useHeroStore((store) => store.user)
  const settings = useHeroStore((store) => store.settings)
  const changeLearningTarget = useHeroStore((store) => store.changeLearningTarget)
  const setDisplay = useHeroStore((store) => store.setDisplay)
  // 선택 패널 상태:
  // | 지금 상태 | 사건                  | 다음 상태 |
  // | none      | 작품·캐릭터 행 누름   | anime · character |
  // | anime     | 작품 고름·딤          | none      |
  // | character | 캐릭터 고름·딤        | none      |
  const [sheet, setSheet] = useState<Sheet>({ kind: 'none' })
  if (user === null) {
    return null
  }
  const animeId = user.selectedAnimeId

  function handleBack() {
    navigate(PATHS.mypage)
  }
  function openAnime() {
    setSheet({ kind: 'anime' })
  }
  function openCharacter() {
    setSheet({ kind: 'character' })
  }
  function close() {
    setSheet({ kind: 'none' })
  }
  // 작품을 바꾸면 그 작품의 첫 번째 고를 수 있는 캐릭터로 함께 바꾼다(캐릭터는 작품에 속함).
  function chooseAnime(nextAnimeId: string) {
    close()
    if (nextAnimeId === animeId) {
      return
    }
    const first = charactersOf(nextAnimeId).find((character) => character.selectable)
    if (first !== undefined) {
      changeLearningTarget(nextAnimeId, first.id)
    }
  }
  function chooseCharacter(characterId: string) {
    close()
    changeLearningTarget(animeId, characterId)
  }
  function setToggle(key: string, value: boolean) {
    if (key === 'showReading' || key === 'showKorean') {
      setDisplay(key, value)
    }
  }

  return (
    <Screen screenId="07-3" title="학습 설정" titleSize="m" onBack={handleBack}>
      <div className="flex flex-col gap-lg pt-xs">
        <SettingsGroup title="학습 대상">
          <SettingsLinkRow label="학습 작품" detail={findAnime(animeId)?.titleKo ?? ''} onSelect={openAnime} />
          <SettingsLinkRow label="학습 캐릭터" detail={characterName(user.selectedCharacterId)} onSelect={openCharacter} />
        </SettingsGroup>
        <SettingsGroup title="표시 설정">
          <SettingsSwitchRow label="히라가나/가타카나 표시" value="showReading" checked={settings.showReading} onChange={setToggle} />
          <SettingsSwitchRow label="한국어 해석 기본 표시" value="showKorean" checked={settings.showKorean} onChange={setToggle} />
        </SettingsGroup>
        <p className="text-center text-caption font-medium whitespace-nowrap text-text-secondary">작품/캐릭터를 바꿔도 저장한 복습 항목은 그대로 유지돼요.</p>
      </div>
      {sheet.kind === 'anime' && (
        <OptionSheet screenId="07-3-anime" title="학습 작품" options={animeOptions()} selected={animeId} onSelect={chooseAnime} onDismiss={close} />
      )}
      {sheet.kind === 'character' && (
        <OptionSheet
          screenId="07-3-character"
          title="학습 캐릭터"
          options={characterOptions(animeId)}
          selected={user.selectedCharacterId}
          onSelect={chooseCharacter}
          onDismiss={close}
        />
      )}
    </Screen>
  )
}
