// 단어 복습 카드. 앞면 = 단어·읽기 + '뜻을 떠올려 보세요', 뒷면 = 하늘색 바탕·브랜드 테두리 2px·글로우 + 뜻·예문.
// 기준: Figma Flashcard(1:348 — 앞면 04-3 9:2458, 뒷면 04-4 9:2490). 높이 300px, 모서리 24px, 안쪽 24px, 간격 12px.

type Side = 'front' | 'back'

type Props = {
  side: Side
  japanese: string
  reading: string
  korean: string
  example: string | null
}

const SIDE_CLASS: Record<Side, string> = {
  front: 'border border-border-default bg-bg-surface shadow-card',
  back: 'border-2 border-border-brand bg-bg-brand-subtle shadow-glow',
}

export function Flashcard({ side, japanese, reading, korean, example }: Props) {
  return (
    <div className={`flex h-[300px] w-full flex-col items-center justify-center gap-sm rounded-xl p-xl text-center ${SIDE_CLASS[side]}`}>
      <p className="font-jp text-[48px] leading-[56px] font-bold text-text-primary">{japanese}</p>
      <p className="font-jp text-jp-body text-text-secondary">{reading}</p>
      <span aria-hidden className="h-px w-[120px] bg-border-strong" />
      {side === 'front' ? (
        <p className="text-body-l text-text-tertiary">뜻을 떠올려 보세요</p>
      ) : (
        <>
          <p className="text-title-m font-bold text-text-brand">{korean}</p>
          {example !== null && <p className="w-full font-jp text-jp-reading text-text-secondary">{example}</p>}
        </>
      )}
    </div>
  )
}
