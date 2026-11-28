// 켜기/끄기 스위치. 기준: 명세 07-2 알림 설정, 04장 접근성(aria).

type Props = {
  label: string
  checked: boolean
  onChange: (next: boolean) => void
}

export function Toggle({ label, checked, onChange }: Props) {
  function handleClick() {
    onChange(!checked)
  }
  const track = checked ? 'bg-bg-brand' : 'bg-bg-overlay'
  const knob = checked ? 'translate-x-5' : 'translate-x-0'
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={handleClick}
      className="flex min-h-14 w-full items-center justify-between rounded-lg bg-bg-surface px-md"
    >
      <span className="text-body-l">{label}</span>
      <span className={`flex h-7 w-12 items-center rounded-full p-0.5 ${track}`}>
        <span className={`h-6 w-6 rounded-full bg-bg-knob transition-transform ${knob}`} />
      </span>
    </button>
  )
}
