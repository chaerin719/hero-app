// 단어·대사 저장함. 같은 항목은 하나만 저장하고, 다시 누르면 해제한다.
// 기준: 명세 03-4·03-6·04-8, E07, QA Q12, 09.2 SavedItem(type + itemId 유일).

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
