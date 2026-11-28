// 하나 고르기 패널: 아래쪽 패널(Modal) 안의 선택지 목록. 고를 수 없는 선택지는 흐리게 + 사유.
// 기준: 명세 04장 모달, 07-2(알림 반복·시간)·07-3(학습 작품·캐릭터). Figma에 선택 패널 화면이 없어 List Row(1:446) 모양을 따른다.

import { Modal } from './Modal'

export type SheetOption = {
  value: string
  label: string
  disabled?: boolean
  note?: string
}

type Props = {
  screenId: string
  title: string
  options: SheetOption[]
  selected: string
  onSelect: (value: string) => void
  onDismiss: () => void
}

type RowProps = {
  option: SheetOption
  selected: boolean
  onSelect: (value: string) => void
}

function OptionRow({ option, selected, onSelect }: RowProps) {
  function handleClick() {
    onSelect(option.value)
  }
  const disabled = option.disabled ?? false
  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={selected}
      onClick={handleClick}
      className="flex h-14 w-full items-center gap-sm border-b border-border-default px-md text-left disabled:opacity-60"
    >
      <span className={`min-w-0 flex-1 text-body-l ${selected ? 'font-bold text-text-brand' : 'text-text-primary'}`}>{option.label}</span>
      {option.note !== undefined && <span className="shrink-0 text-body-m text-text-tertiary">{option.note}</span>}
      {selected && (
        <span aria-hidden="true" className="shrink-0 text-label-l font-bold text-text-brand">
          ✓
        </span>
      )}
    </button>
  )
}

export function OptionSheet({ screenId, title, options, selected, onSelect, onDismiss }: Props) {
  return (
    <Modal screenId={screenId} title={title} onDismiss={onDismiss}>
      <div className="flex flex-col overflow-hidden rounded-lg border border-border-default">
        {options.map((option) => (
          <OptionRow key={option.value} option={option} selected={option.value === selected} onSelect={onSelect} />
        ))}
      </div>
    </Modal>
  )
}
