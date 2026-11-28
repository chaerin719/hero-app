// 03-6 명대사 상세. 장면·출처 배지, 한국어 뜻·일본어·읽기, 발음 듣기, 대사·단어 저장, 학습 완료(→ 03-10).
// 기준: 명세 03.3 03-6, D03(명대사는 완료 버튼으로 판정, 중도 이탈은 보상 없음), E05·E07, Figma node 9-2201
// (장면 250px + 스크림, 배지 위 200px, 뒤로 위 58px, body 위 20px·좌우 30px·사이 14px, 아래 60px 페이드).
// Figma와 다른 곳: '학습 완료' 버튼은 Figma 화면 아래(스크롤 밖)에 있다고 보고 단어 목록 끝에 둔다(D03 완료 판정에 필요).
// 단어 수는 실제 단어 수를 센다(Figma '5개'는 카드 3개와 맞지 않는다).

import { useState } from 'react'
import { BackButton } from '@/components/ui/BackButton'
import { Button } from '@/components/ui/Button'
import { FallbackImage } from '@/components/ui/FallbackImage'
import { WordCard } from '@/components/ui/WordCard'
import { dialogueSourceLabel, findCharacter, findDialogue, findWord, type Word } from '@/data/content'
import { isSaved } from '@/domain/saved'
import { speakJapanese } from '@/lib/speech'
import { useHeroStore } from '@/lib/store'

type Props = {
  dialogueId: string
  onComplete: () => void
  onExit: () => void
}

// 발음 듣기 상태 전이:
// | 지금 상태 | 사건                          | 다음 상태   |
// | ready     | 발음 듣기, 브라우저 음성 없음 | unsupported |
type Speech = { kind: 'ready' } | { kind: 'unsupported' }

export function ScriptDetail({ dialogueId, onComplete, onExit }: Props) {
  const state = useHeroStore()
  const [speech, setSpeech] = useState<Speech>({ kind: 'ready' })
  const dialogue = findDialogue(dialogueId)
  if (dialogue === undefined) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-md bg-bg-base px-[30px]" data-screen="03-6">
        <p className="text-body-m text-text-error">명대사를 불러올 수 없어요.</p>
        <Button variant="secondary" onClick={onExit}>
          목록으로
        </Button>
      </div>
    )
  }
  const animeId = dialogue.animeId
  const episodeId = dialogue.episodeId
  const speaker = findCharacter(dialogue.speakerCharacterId)
  const dialogueSaved = isSaved(state, 'dialogue', dialogue.id)
  const words: Word[] = []
  for (const wordId of dialogue.wordIds) {
    const word = findWord(wordId)
    if (word !== undefined) {
      words.push(word)
    }
  }

  function toggleDialogue() {
    state.toggleSaved({ type: 'dialogue', itemId: dialogueId, animeId, episodeId })
  }
  function toggleWord(itemId: string) {
    state.toggleSaved({ type: 'word', itemId, animeId, episodeId })
  }
  function listen() {
    const result = speakJapanese(dialogue?.japanese ?? '')
    if (result.kind === 'unsupported') {
      setSpeech({ kind: 'unsupported' })
    }
  }

  return (
    <div className="relative h-full bg-bg-base" data-screen="03-6">
      <div className="h-full overflow-y-auto">
        <div className="relative h-[250px] w-full overflow-hidden">
          <FallbackImage
            src={dialogue.sceneImage}
            alt=""
            className="absolute inset-0 size-full object-cover"
            fallback={<span aria-hidden className="absolute inset-0 bg-gradient-to-r from-quote-from to-quote-to" />}
          />
          <span aria-hidden className="absolute inset-0 bg-gradient-to-b from-scrim-scene-top via-transparent via-40% to-scrim-scene-bottom" />
          <span className="absolute top-[200px] left-[30px] flex items-center gap-xs rounded-full border border-border-accent bg-bg-accent-subtle px-md py-xs text-caption whitespace-nowrap text-text-primary">
            <span className="font-medium">{dialogueSourceLabel(dialogue)}</span>
            <span className="font-bold">{speaker?.nameJa}</span>
          </span>
        </div>

        <div className="flex flex-col gap-[14px] px-[30px] pt-lg pb-[60px]">
          <div className="flex flex-col gap-2xs">
            {state.settings.showKorean && <p className="text-title-m font-bold text-text-primary">{dialogue.korean}</p>}
            <p className="font-jp text-jp-quote font-bold text-text-brand">{dialogue.japanese}</p>
            {state.settings.showReading && <p className="font-jp text-jp-reading text-text-secondary">{dialogue.reading}</p>}
          </div>

          <div className="flex gap-sm">
            <Button variant="secondary" className="min-w-0 flex-1" onClick={listen}>
              발음 듣기
            </Button>
            <Button variant={dialogueSaved ? 'secondary' : 'primary'} aria-pressed={dialogueSaved} className="min-w-0 flex-1" onClick={toggleDialogue}>
              {dialogueSaved ? '대사 저장됨' : '대사 저장'}
            </Button>
          </div>
          {speech.kind === 'unsupported' && <p className="text-body-m text-text-tertiary">이 브라우저에서는 발음을 들을 수 없어요.</p>}

          <div className="flex items-center justify-between font-medium whitespace-nowrap">
            <h2 className="text-title-s text-text-primary">단어</h2>
            <span className="text-caption text-text-secondary">{words.length}개</span>
          </div>
          {words.length === 0 && <p className="text-body-m text-text-tertiary">이 대사의 단어를 준비 중이에요.</p>}
          {words.map((word) => (
            <WordCard
              key={word.id}
              japanese={word.japanese}
              reading={word.reading}
              korean={word.korean}
              saved={isSaved(state, 'word', word.id)}
              value={word.id}
              onToggle={toggleWord}
            />
          ))}

          <Button block className="mt-xs" onClick={onComplete}>
            학습 완료
          </Button>
        </div>
      </div>

      <BackButton onBack={onExit} className="absolute top-[58px] left-lg" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[60px] bg-gradient-to-b from-bg-base/0 to-bg-base" />
    </div>
  )
}
