// 단어 카드: 단어·읽기(96px 칸) · 뜻 · 44px 저장 버튼(저장됨 ✓ 채움 / 저장 + 테두리). 저장되면 카드 테두리도 브랜드색.
// 기준: Figma Word Card(1:317 — 03-6 9:2230 저장됨, 9:2231 저장 전), 명세 E07(같은 표현은 토글, 하나만 저장).

type Props = {
  japanese: string
  reading: string
  korean: string
  saved: boolean
  // 목록 안에서 쓸 때는 value + onToggle로 넘겨 화살표 함수를 겹치지 않는다.
  value: string
  onToggle: (value: string) => void
}

export function WordCard({ japanese, reading, korean, saved, value, onToggle }: Props) {
  function handleClick() {
    onToggle(value)
  }
  const border = saved ? 'border-border-brand' : 'border-border-default'
  const button = saved ? 'bg-bg-brand text-label-l text-text-on-brand' : 'border-[1.5px] border-border-brand text-title-m text-text-brand'
  return (
    <div className={`flex w-full items-center gap-md rounded-lg border bg-bg-surface p-md ${border}`}>
      <div className="flex w-24 shrink-0 flex-col font-jp">
        <span className="text-jp-quote font-bold text-text-primary">{japanese}</span>
        <span className="text-jp-reading text-text-secondary">{reading}</span>
      </div>
      <p className="min-w-0 flex-1 text-body-m text-text-primary">{korean}</p>
      <button
        type="button"
        aria-pressed={saved}
        aria-label={saved ? `${japanese} 저장 해제` : `${japanese} 저장`}
        onClick={handleClick}
        className={`flex size-11 shrink-0 items-center justify-center rounded-full font-bold ${button}`}
      >
        {saved ? '✓' : '+'}
      </button>
    </div>
  )
}
