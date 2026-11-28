// 단어·대사 저장함. 같은 항목은 하나만 저장하고, 다시 누르면 해제한다.
// 기준: 명세 03-4·03-6·04-8, E07, QA Q12, 09.2 SavedItem(type + itemId 유일), 03-3 메모장 영역.

import type { RootState, SavedItem, SavedItemType } from './state'

export type SaveInput = {
  type: SavedItemType
  itemId: string
  animeId: string
  episodeId: string | null
}

export function isSaved(state: RootState, type: SavedItemType, itemId: string): boolean {
  return state.saved.some((item) => item.type === type && item.itemId === itemId)
}

export function toggleSaved(state: RootState, input: SaveInput, nowMs: number): RootState {
  if (isSaved(state, input.type, input.itemId)) {
    const saved = state.saved.filter((item) => !(item.type === input.type && item.itemId === input.itemId))
    return { ...state, saved }
  }
  const item: SavedItem = { ...input, savedAt: new Date(nowMs).toISOString() }
  return { ...state, saved: [...state.saved, item] }
}

// 메모장 글자 수 상한. 명세에 값이 없어 채팅 메시지 상한(D01 500자)과 맞췄다.
export const MEMO_MAX = 500

// 회차 메모를 덮어쓴다. 상한을 넘는 부분은 자르고, 빈 메모는 지운다.
export function writeMemo(state: RootState, episodeId: string, text: string): RootState {
  const memos = { ...state.memos }
  const trimmed = text.slice(0, MEMO_MAX)
  if (trimmed.trim() === '') {
    delete memos[episodeId]
  } else {
    memos[episodeId] = trimmed
  }
  return { ...state, memos }
}
