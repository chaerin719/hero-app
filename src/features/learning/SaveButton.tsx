// 저장/해제 토글 버튼(문장·단어·대사). 기준: 명세 03-4·03-6, E07(같은 표현 토글, 하나만 저장).

type SaveButtonProps = {
  label: string
  saved: boolean
  value: string
  onToggle: (value: string) => void
}

export function SaveButton({ label, saved, value, onToggle }: SaveButtonProps) {
  function handleClick() {
    onToggle(value)
  }
  return (
    <button type="button" aria-pressed={saved} onClick={handleClick} className="rounded-full border border-border-brand px-sm py-2xs text-label-m text-text-brand aria-pressed:bg-bg-brand aria-pressed:text-text-on-brand">
      {saved ? `${label} 저장됨` : `${label} 저장`}
    </button>
  )
}
