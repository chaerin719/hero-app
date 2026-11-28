// 화면 안 탭(대사 / 단어장 / 메모장 등). 항목은 같은 폭, 선택 항목은 글자 진하게 + 아래 3px 브랜드 막대.
// 기준: Figma Tabs(1:277)·Tab Item(1:270) — 03-3 9:2063(아래 1px 테두리, 항목 위 12px·사이 8px, Label/L).

type Item = {
  value: string
  label: string
}

type Props = {
  items: Item[]
  selected: string
  // 목록 안 클릭 처리는 value + onSelect로 넘긴다.
  onSelect: (value: string) => void
}

export function Tabs({ items, selected, onSelect }: Props) {
  return (
    <div role="tablist" className="flex w-full border-b border-border-default">
      {items.map((item) => (
        <TabItem key={item.value} item={item} selected={item.value === selected} onSelect={onSelect} />
      ))}
    </div>
  )
}

type ItemProps = {
  item: Item
  selected: boolean
  onSelect: (value: string) => void
}

function TabItem({ item, selected, onSelect }: ItemProps) {
  function handleClick() {
    onSelect(item.value)
  }
  const text = selected ? 'text-text-primary' : 'text-text-tertiary'
  const bar = selected ? 'bg-bg-brand' : ''
  return (
    <button type="button" role="tab" aria-selected={selected} onClick={handleClick} className="flex min-w-0 flex-1 flex-col items-center justify-end gap-xs pt-sm">
      <span className={`text-label-l font-bold whitespace-nowrap ${text}`}>{item.label}</span>
      <span aria-hidden className={`block h-[3px] w-full ${bar}`} />
    </button>
  )
}
