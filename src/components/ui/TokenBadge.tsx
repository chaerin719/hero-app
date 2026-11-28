// 토큰 표시 알약(보유 토큰 · 필요 토큰). 기준: Figma Token(03-1 15:2658 '토큰 3개', 03-5 15:2662 '토큰 1개 / 대사').

type Props = {
  label: string
  className?: string
}

export function TokenBadge({ label, className = '' }: Props) {
  return (
    <span className={`inline-flex shrink-0 items-center justify-center rounded-[15px] bg-bg-surface-raised px-sm py-[6px] text-[13px] leading-normal font-bold whitespace-nowrap text-text-brand ${className}`}>
      {label}
    </span>
  )
}
