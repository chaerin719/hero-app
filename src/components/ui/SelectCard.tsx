// 하나를 고르는 카드(작품·캐릭터 선택). 선택 표시는 테두리 + aria-pressed(색만으로 구분하지 않음).
// 기준: 명세 04장 접근성, 03.1 01-2·01-3.

type Props = {
  value: string
  title: string
  subtitle?: string
  selected: boolean
  disabled?: boolean
  onSelect: (value: string) => void
}

export function SelectCard({ value, title, subtitle, selected, disabled = false, onSelect }: Props) {
  function handleClick() {
    onSelect(value)
  }
  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={selected}
      onClick={handleClick}
      className="flex aspect-[3/4] flex-col justify-end rounded-lg border-2 border-transparent bg-bg-surface-raised p-sm text-left disabled:opacity-50 aria-pressed:border-border-brand"
    >
      <span className="text-label-l font-bold">
        {selected ? '✓ ' : ''}
        {title}
      </span>
      {subtitle !== undefined && <span className="font-jp text-jp-reading text-text-tertiary">{subtitle}</span>}
    </button>
  )
}
