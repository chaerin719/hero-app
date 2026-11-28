// 뒤로 버튼: 44px 흰 원 + 왼쪽 꺾쇠. 기준: Figma icon-button(03-5 9:2151, 03-6 9:2215).

type Props = {
  onBack: () => void
  className?: string
}

export function BackButton({ onBack, className = '' }: Props) {
  return (
    <button
      type="button"
      aria-label="뒤로"
      onClick={onBack}
      className={`flex size-11 shrink-0 items-center justify-center rounded-full border border-border-default bg-bg-surface ${className}`}
    >
      <img src="/assets/icon/back.svg" alt="" width={8} height={14} draggable={false} />
    </button>
  )
}
