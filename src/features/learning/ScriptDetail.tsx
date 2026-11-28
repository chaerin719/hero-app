// 03-6 명대사 상세. 일본어, 읽기, 한국어 뜻, 단어, 저장, 학습 완료(→ 03-10).
// 기준: 명세 03.3 03-6, D03(명대사는 완료 버튼으로 판정), Figma node 9-2201.
// TODO(5-2): 표준 표현, 발음 연습(평가 미연동 시 시뮬레이션 명시 — 고객 요청 콘텐츠 6).

import { Button } from '@/components/ui/Button'
import { Screen } from '@/components/ui/Screen'
import { characterName, findDialogue, findWord } from '@/data/content'
import { isSaved } from '@/domain/saved'
import { useHeroStore } from '@/lib/store'
import { SaveButton } from './SaveButton'

type Props = {
  dialogueId: string
  onComplete: () => void
}

export function ScriptDetail({ dialogueId, onComplete }: Props) {
  const state = useHeroStore()
  const dialogue = findDialogue(dialogueId)
  if (dialogue === undefined) {
    return (
      <Screen screenId="03-6" title="명대사" onBack={onComplete}>
        <p className="text-body-m text-text-error">명대사를 불러올 수 없어요.</p>
      </Screen>
    )
  }
  const animeId = dialogue.animeId
  const episodeId = dialogue.episodeId

  function toggleDialogue(itemId: string) {
    state.toggleSaved({ type: 'dialogue', itemId, animeId, episodeId })
  }
  function toggleWord(itemId: string) {
    state.toggleSaved({ type: 'word', itemId, animeId, episodeId })
  }

  return (
    <Screen screenId="03-6" title={characterName(dialogue.speakerCharacterId)} onBack={onComplete}>
      <div className="rounded-xl bg-bg-surface p-xl">
        <p className="font-jp text-jp-quote font-bold">{dialogue.japanese}</p>
        {state.settings.showReading && <p className="mt-xs font-jp text-jp-reading text-text-tertiary">{dialogue.reading}</p>}
        {state.settings.showKorean && <p className="mt-md text-body-l">{dialogue.korean}</p>}
        <div className="mt-md">
          <SaveButton label="대사" value={dialogue.id} saved={isSaved(state, 'dialogue', dialogue.id)} onToggle={toggleDialogue} />
        </div>
      </div>
      <h2 className="mt-xl text-label-l font-bold">단어</h2>
      {dialogue.wordIds.length === 0 && <p className="mt-xs text-body-m text-text-tertiary">이 대사의 단어를 준비 중이에요.</p>}
      <ul className="mt-xs flex flex-col gap-xs">
        {dialogue.wordIds.map((wordId) => (
          <li key={wordId} className="flex items-center justify-between rounded-lg bg-bg-surface p-sm">
            <span>
              <span className="font-jp text-jp-body">{findWord(wordId)?.japanese}</span>
              <span className="ml-xs font-jp text-jp-reading text-text-tertiary">{findWord(wordId)?.reading}</span>
              <span className="ml-xs text-body-m">{findWord(wordId)?.korean}</span>
            </span>
            <SaveButton label="단어" value={wordId} saved={isSaved(state, 'word', wordId)} onToggle={toggleWord} />
          </li>
        ))}
      </ul>
      <Button block className="mt-xl" onClick={onComplete}>
        학습 완료
      </Button>
    </Screen>
  )
}
