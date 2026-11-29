// 주간 캐릭터 랭킹 행: 순위 배지(1~3위 메달, 이후 숫자) · 아바타 56px · 이름/점수 · 작품 · 주간 기여 비율 막대.
// 기준: Figma Ranking Row(1:360 — 05-1 9:2704~9:2708, 05-3 35:3896~35:3898). 안쪽 16·12px, 사이 12px, 모서리 16px.
// 강조 테두리(2px 브랜드)는 Figma에서 1위 행에만 있는데, 1위가 내 캐릭터이기도 하다 — 여기서는 '내 캐릭터' 표시로 쓴다
// (내 캐릭터가 1위가 아니어도 목록에서 찾을 수 있게).

import { FallbackImage } from './FallbackImage'

const MEDAL_CLASS: Record<number, string> = {
  1: 'bg-medal-gold text-text-primary',
  2: 'bg-medal-silver text-text-primary',
  3: 'bg-medal-bronze text-text-primary',
}

type Props = {
  rank: number
  name: string
  subtitle: string
  scoreText: string
  // 막대 채움 비율(0~1) = 1위 점수 대비.
  ratio: number
  avatar: string | null
  highlighted: boolean
}

export function RankingRow({ rank, name, subtitle, scoreText, ratio, avatar, highlighted }: Props) {
  const borderClass = highlighted ? 'border-2 border-border-brand' : 'border border-border-default'
  const badgeClass = MEDAL_CLASS[rank] ?? 'text-text-tertiary'
  const fillPercent = Math.max(0, Math.min(1, ratio)) * 100
  return (
    <li className={`flex w-full items-center gap-sm rounded-lg bg-bg-surface px-md py-sm ${borderClass}`}>
      <span className={`flex size-8 shrink-0 items-center justify-center rounded-full text-label-m font-bold ${badgeClass}`}>{rank}</span>
      <span className="size-14 shrink-0 overflow-hidden rounded-full">
        <FallbackImage
          src={avatar}
          alt=""
          className="size-full object-cover"
          fallback={<span className="flex size-full items-center justify-center bg-bg-surface-raised text-title-s font-bold text-text-brand">{name.slice(0, 1)}</span>}
        />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-2xs">
        <span className="flex items-center justify-between whitespace-nowrap">
          <span className="truncate text-title-s font-medium text-text-primary">{name}</span>
          <span className="text-label-m font-bold text-text-brand tabular-nums">{scoreText}</span>
        </span>
        <span className="text-caption font-medium whitespace-nowrap text-text-secondary">{subtitle}</span>
        <span className="h-2 w-full overflow-hidden rounded-[4px] bg-bg-overlay">
          {fillPercent > 0 && <span className="block h-full bg-bg-brand" style={{ width: `${fillPercent}%` }} />}
        </span>
      </span>
    </li>
  )
}
