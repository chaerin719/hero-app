// 그림이 있는 선택 카드 두 가지: 가로 카드(01-2 작품)와 세로 카드(01-3 캐릭터).
// 기준: Figma 01-2 작품 카드(9:1704 선택·9:1712 미선택), 01-3 캐릭터 카드(9:1752 선택·9:1758 미선택), 명세 04장 접근성.
// 그림은 카드 크기로 미리 구운 파일(흰 그라데이션 포함, public/assets)이라 카드를 꽉 채운다.
// 고를 수 없는 항목은 Figma 01-3처럼 흐리게(60%) 두고 누를 수 없게 한다. 01-2 작품 카드에도 같은 규칙을 쓴다(Figma 01-2는 흐리지 않음).
// 선택 표시는 테두리 + 체크 + aria-pressed(색만으로 구분하지 않음).

import { FallbackImage } from './FallbackImage'

type Layout = 'row' | 'tile'

type Props = {
  layout: Layout
  value: string
  title: string
  subtitle: string
  image: string | null
  selected: boolean
  available: boolean
  onSelect: (value: string) => void
}

const LAYOUT_CLASS: Record<Layout, string> = {
  row: 'h-[126px] w-full flex-row items-center justify-end',
  tile: 'h-[228px] w-[156px] flex-col items-center justify-end',
}

const INFO_CLASS: Record<Layout, string> = {
  row: 'items-start',
  tile: 'items-center',
}

export function ImageSelectCard({ layout, value, title, subtitle, image, selected, available, onSelect }: Props) {
  function handleClick() {
    onSelect(value)
  }
  const border = selected ? 'border-2 border-border-brand shadow-select' : 'border border-border-default'
  const dim = available ? '' : 'opacity-60'
  const label = available ? `${title} ${subtitle}` : `${title} ${subtitle} (출시 예정)`
  return (
    <button
      type="button"
      disabled={!available}
      aria-pressed={selected}
      aria-label={label}
      onClick={handleClick}
      className={`relative flex shrink-0 gap-lg overflow-hidden rounded-xl bg-bg-surface p-md text-left ${LAYOUT_CLASS[layout]} ${border} ${dim}`}
    >
      <FallbackImage src={image} alt="" className="pointer-events-none absolute inset-0 size-full object-cover" fallback={null} />
      <span className={`relative flex flex-col gap-[2px] whitespace-nowrap ${INFO_CLASS[layout]}`}>
        <span className="text-title-m font-bold text-text-primary">{title}</span>
        <span className="font-jp text-jp-reading text-text-secondary">{subtitle}</span>
      </span>
      {layout === 'row' && <Radio selected={selected} />}
    </button>
  )
}

type RadioProps = {
  selected: boolean
}

function Radio({ selected }: RadioProps) {
  if (selected) {
    return (
      <span aria-hidden className="relative flex size-7 shrink-0 items-center justify-center rounded-full bg-bg-brand text-label-m font-bold text-text-on-brand">
        ✓
      </span>
    )
  }
  return <span aria-hidden className="relative size-7 shrink-0 rounded-full border-[1.5px] border-border-strong" />
}
