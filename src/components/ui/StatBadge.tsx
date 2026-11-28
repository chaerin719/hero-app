// 작은 지표 배지: 이름(중간 굵기) + 값(굵게). 연속 학습일·출처 표시.
// 기준: Figma Stat Badge(1:115 — brand 04-6 9:2568 '연속 학습 3일', accent 04-5 9:2526 '1기 7화 五条悟'). 안쪽 16·8px, 간격 8px, 둥근 끝.

type Tone = 'brand' | 'accent'

type Props = {
  label: string
  value: string
  tone: Tone
  className?: string
}

const TONE_CLASS: Record<Tone, { box: string; label: string; value: string }> = {
  brand: { box: 'border-border-brand bg-bg-brand-subtle', label: 'text-text-secondary', value: 'text-text-brand' },
  accent: { box: 'border-border-accent bg-bg-accent-subtle', label: 'text-text-on-brand', value: 'text-text-on-brand' },
}

export function StatBadge({ label, value, tone, className = '' }: Props) {
  const look = TONE_CLASS[tone]
  return (
    <span className={`inline-flex items-center gap-xs rounded-full border px-md py-xs text-caption whitespace-nowrap ${look.box} ${className}`}>
      <span className={`font-medium ${look.label}`}>{label}</span>
      <span className={`font-bold ${look.value}`}>{value}</span>
    </span>
  )
}
