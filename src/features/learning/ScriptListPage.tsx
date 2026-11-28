// 03-5 명대사 목록. 캐릭터 필터, 대사 선택 → 03-8/03-9. 필터 결과 0건이면 안내.
// 기준: 명세 03.3 03-5, Figma node 9-2139.
// TODO(5-2): 회차 필터, 명대사 확정본(고객 요청 콘텐츠 4).

import { useState } from 'react'
import { useNavigate } from 'react-router'
import { EmptyState, ListRow } from '@/components/ui/Card'
import { Screen } from '@/components/ui/Screen'
import { DIALOGUES, characterName } from '@/data/content'
import { PATHS } from '@/lib/paths'
import { useHeroStore } from '@/lib/store'
import { useStartLearning } from './useStartLearning'

type Filter = { kind: 'all' } | { kind: 'selected' }

export function ScriptListPage() {
  const navigate = useNavigate()
  const selectedCharacterId = useHeroStore((store) => store.user?.selectedCharacterId ?? '')
  const [filter, setFilter] = useState<Filter>({ kind: 'all' })
  const { request, modal } = useStartLearning()

  const dialogues = DIALOGUES.filter((dialogue) => {
    return filter.kind === 'all' || dialogue.speakerCharacterId === selectedCharacterId
  })

  function handleBack() {
    navigate(PATHS.learn)
  }
  function showAll() {
    setFilter({ kind: 'all' })
  }
  function showSelected() {
    setFilter({ kind: 'selected' })
  }
  function selectDialogue(dialogueId: string) {
    request({ contentType: 'SCRIPT', contentId: dialogueId })
  }

  return (
    <Screen screenId="03-5" title="명대사 학습" onBack={handleBack}>
      <div className="mb-md flex gap-xs">
        <button type="button" aria-pressed={filter.kind === 'all'} onClick={showAll} className="rounded-full bg-bg-surface px-md py-xs text-label-m aria-pressed:bg-bg-brand aria-pressed:text-text-on-brand">
          전체
        </button>
        <button type="button" aria-pressed={filter.kind === 'selected'} onClick={showSelected} className="rounded-full bg-bg-surface px-md py-xs text-label-m aria-pressed:bg-bg-brand aria-pressed:text-text-on-brand">
          {characterName(selectedCharacterId)}
        </button>
      </div>
      {dialogues.length === 0 && <EmptyState message="이 조건의 명대사가 아직 없어요" />}
      <div className="flex flex-col gap-sm">
        {dialogues.map((dialogue) => (
          <ListRow
            key={dialogue.id}
            value={dialogue.id}
            title={dialogue.japanese}
            subtitle={`${characterName(dialogue.speakerCharacterId)} · ${dialogue.korean}`}
            onSelect={selectDialogue}
          />
        ))}
      </div>
      {modal}
    </Screen>
  )
}
