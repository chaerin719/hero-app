// 저장함 범위(작품 · 회차 · 종류)와 저장 항목 표시 문구. 04-1·04-2·04-7·04-8과 저장함 복습이 같은 규칙을 쓴다.
// 기준: 명세 03.4 04-7(작품별 저장 개수·회차 목록), 04-8(단어/대사 조회), Figma Saved Item 메타 줄(04-1 9:2387 '단어 · 주술회전 1기 7화', 04-2 9:2421 '대사 · 고죠 사토루').

import { savedContentOf, type SavedContent } from '@/data/savedContent'
import type { SavedItem, SavedItemType } from '@/domain/state'

// 회차 정보가 없는 저장 항목(명대사)을 모으는 칸.
export const NO_EPISODE = 'etc'

// 04-7 '종류별'에서 들어가는 작품 전체 칸.
export const ALL_EPISODES = 'all'

export type TypeFilter = 'all' | SavedItemType

export const TYPE_FILTERS: { value: TypeFilter; label: string }[] = [
  { value: 'all', label: '전체' },
  { value: 'word', label: '단어' },
  { value: 'dialogue', label: '대사' },
]

export function toTypeFilter(value: string | null): TypeFilter {
  if (value === 'word' || value === 'dialogue') {
    return value
  }
  return 'all'
}

// 회차 칸 id(경로의 :episodeId) → 저장 항목의 episodeId 조건.
function inEpisode(item: SavedItem, episodeParam: string): boolean {
  if (episodeParam === ALL_EPISODES) {
    return true
  }
  if (episodeParam === NO_EPISODE) {
    return item.episodeId === null
  }
  return item.episodeId === episodeParam
}

export function itemsInScope(saved: SavedItem[], animeId: string, episodeParam: string, type: TypeFilter): SavedItem[] {
  return saved.filter((item) => {
    const typeMatches = type === 'all' || item.type === type
    return item.animeId === animeId && inEpisode(item, episodeParam) && typeMatches
  })
}

export function countByType(items: SavedItem[]): { words: number; sentences: number } {
  let words = 0
  for (const item of items) {
    if (item.type === 'word') {
      words += 1
    }
  }
  return { words, sentences: items.length - words }
}

// '단어 8 · 대사 6'(04-1 작품 카드, 04-7 회차 행).
export function typeCountLabel(items: SavedItem[]): string {
  const counts = countByType(items)
  return `단어 ${counts.words} · 대사 ${counts.sentences}`
}

// 메타 줄. withSource = 04-1 최근 저장처럼 단어 출처 회차까지 보일 때.
export function savedMeta(content: SavedContent, withSource: boolean): string {
  if (content.kind === 'dialogue') {
    return `대사 · ${content.speakerKo}`
  }
  if (withSource && content.source !== null) {
    return `단어 · ${content.source}`
  }
  return '단어'
}

export type SavedRow = {
  key: string
  item: SavedItem
  content: SavedContent | undefined
}

// 화면 목록용: 콘텐츠를 찾지 못한 항목도 행으로 남겨 '자료 없음'을 보인다(E15).
export function savedRows(items: SavedItem[], keyOf: (item: SavedItem) => string): SavedRow[] {
  return items.map((item) => {
    return { key: keyOf(item), item, content: savedContentOf(item) }
  })
}
