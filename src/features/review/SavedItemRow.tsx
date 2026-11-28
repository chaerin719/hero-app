// 저장 항목 한 줄: 콘텐츠를 찾아 Saved Item 카드로 그린다. 콘텐츠가 없으면 '자료 없음' 카드(E15).
// 기준: Figma Saved Item(1:333), 명세 03.4 04-3(원본 자료가 없으면 오류 안내).

import { SavedItemCard } from '@/components/ui/SavedItemCard'
import { savedMeta, type SavedRow } from './savedScope'

type Props = {
  row: SavedRow
  saved: boolean
  withSource: boolean
  // 04-2 완료 표시처럼 메타 줄 뒤에 붙일 말.
  metaSuffix?: string
  onSelect?: (key: string) => void
  onToggleSave?: (key: string) => void
}

export function SavedItemRow({ row, saved, withSource, metaSuffix = '', onSelect, onToggleSave }: Props) {
  const content = row.content
  if (content === undefined) {
    return (
      <SavedItemCard
        variant="sentence"
        japanese="자료 없음"
        reading=""
        korean="원본 자료를 찾을 수 없어요."
        meta={`${row.item.type === 'word' ? '단어' : '대사'}${metaSuffix}`}
        saved={saved}
        value={row.key}
        onSelect={onSelect}
        onToggleSave={onToggleSave}
      />
    )
  }
  return (
    <SavedItemCard
      variant={content.kind === 'word' ? 'word' : 'sentence'}
      japanese={content.japanese}
      reading={content.reading}
      korean={content.korean}
      meta={`${savedMeta(content, withSource)}${metaSuffix}`}
      saved={saved}
      value={row.key}
      onSelect={onSelect}
      onToggleSave={onToggleSave}
    />
  )
}
