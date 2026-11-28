// 작은 지표 배지: 이름(중간 굵기) + 값(굵게). 연속 학습일·출처 표시.
// 기준: Figma Stat Badge(1:115 — brand 04-6 9:2568 '연속 학습 3일', accent 04-5 9:2526 '1기 7화 五条悟'(사진 위 흰 글자),
// accentInk 07-1 9:3103 'Lv. 1'(밝은 바탕 위 검은 글자)). 안쪽 16·8px, 간격 8px, 둥근 끝.

type Tone = 'brand' | 'accent' | 'accentInk'

type Props = {
  label: string
  value: string
  tone: Tone
  className?: string
}

const TONE_CLASS: Record<Tone, { box: string; label: string; value: string }> = {
  brand: { box: 'border-border-brand bg-bg-brand-subtle', label: 'text-text-secondary', value: 'text-text-brand' },
  accent: { box: 'border-border-accent bg-bg-accent-subtle', label: 'text-text-on-brand', value: 'text-text-on-brand' },
  accentInk: { box: 'border-border-accent bg-bg-accent-subtle', label: 'text-text-primary', value: 'text-text-primary' },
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
