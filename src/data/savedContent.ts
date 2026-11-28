// 저장 항목(SavedItem) → 복습·저장함 화면에 보일 콘텐츠. 단어는 Word, 대사는 명대사(Dialogue)나 영상 대사(Cue).
// 기준: Figma Saved Item(1:333 — 04-1 9:2387, 04-2 9:2421·9:2422), Flashcard(1:348 — 04-3 9:2458, 04-4 9:2490), 04-5 9:2524·9:2527,
// 명세 E15(콘텐츠 누락 시 대체 — 찾지 못하면 undefined를 돌려 화면이 안내한다).

import type { SavedItem } from '@/domain/state'
import {
  CHARACTERS,
  CUES,
  DIALOGUES,
  clipsOf,
  dialogueSourceLabel,
  episodeLabel,
  findAnime,
  findCharacter,
  findDialogue,
  findEpisode,
  findWord,
  type Cue,
  type Dialogue,
} from './content'

export type SavedWord = {
  kind: 'word'
  japanese: string
  reading: string
  korean: string
  // 04-4 뒷면 예문: 이 단어가 들어 있는 대사(같은 회차 우선).
  example: string | null
  // 04-1 '주술회전 1기 1화'. 회차를 모르면 null.
  source: string | null
}

export type SavedSentence = {
  kind: 'dialogue'
  japanese: string
  reading: string
  korean: string
  speakerKo: string
  speakerJa: string
  // '1기 7화' 또는 '1기'.
  sourceLabel: string
  sceneImage: string | null
}

export type SavedContent = SavedWord | SavedSentence

function episodeSource(animeId: string, episodeId: string | null): string | null {
  if (episodeId === null) {
    return null
  }
  const episode = findEpisode(episodeId)
  if (episode === undefined) {
    return null
  }
  const title = findAnime(animeId)?.titleKo ?? ''
  return `${title} ${episodeLabel(episode)}`.trim()
}

function exampleOf(wordId: string, episodeId: string | null): string | null {
  const sameEpisode = CUES.find((cue) => cue.episodeId === episodeId && cue.wordIds.includes(wordId))
  if (sameEpisode !== undefined) {
    return sameEpisode.japanese
  }
  const dialogue = DIALOGUES.find((candidate) => candidate.wordIds.includes(wordId))
  if (dialogue !== undefined) {
    return dialogue.japanese
  }
  const cue = CUES.find((candidate) => candidate.wordIds.includes(wordId))
  return cue?.japanese ?? null
}

function fromDialogue(dialogue: Dialogue): SavedSentence {
  const speaker = findCharacter(dialogue.speakerCharacterId)
  return {
    kind: 'dialogue',
    japanese: dialogue.japanese,
    reading: dialogue.reading,
    korean: dialogue.korean,
    speakerKo: speaker?.nameKo ?? dialogue.speakerCharacterId,
    speakerJa: speaker?.nameJa ?? '',
    sourceLabel: dialogueSourceLabel(dialogue),
    sceneImage: dialogue.sceneImage ?? dialogue.thumbnailImage,
  }
}

// 영상 대사의 장면 그림 = 그 대사가 들어 있는 클립 썸네일, 없으면 회차 표지.
function fromCue(cue: Cue): SavedSentence {
  const speaker = CHARACTERS.find((character) => character.nameJa === cue.speakerJa)
  const episode = findEpisode(cue.episodeId)
  const clip = clipsOf(cue.episodeId).find((candidate) => cue.startSec >= candidate.startSec && cue.startSec < candidate.endSec)
  return {
    kind: 'dialogue',
    japanese: cue.japanese,
    reading: cue.reading,
    korean: cue.korean,
    speakerKo: speaker?.nameKo ?? cue.speakerJa,
    speakerJa: cue.speakerJa,
    sourceLabel: episode === undefined ? '' : episodeLabel(episode),
    sceneImage: clip?.thumbnailImage ?? episode?.coverImage ?? null,
  }
}

export function savedContentOf(item: SavedItem): SavedContent | undefined {
  if (item.type === 'word') {
    const word = findWord(item.itemId)
    if (word === undefined) {
      return undefined
    }
    return {
      kind: 'word',
      japanese: word.japanese,
      reading: word.reading,
      korean: word.korean,
      example: exampleOf(word.id, item.episodeId),
      source: episodeSource(item.animeId, item.episodeId),
    }
  }
  const dialogue = findDialogue(item.itemId)
  if (dialogue !== undefined) {
    return fromDialogue(dialogue)
  }
  const cue = CUES.find((candidate) => candidate.id === item.itemId)
  if (cue !== undefined) {
    return fromCue(cue)
  }
  return undefined
}

// 복습 대상 후보: 콘텐츠가 있는 저장 항목만(E15).
export function reviewableItems(saved: SavedItem[]): SavedItem[] {
  return saved.filter((item) => savedContentOf(item) !== undefined)
}
