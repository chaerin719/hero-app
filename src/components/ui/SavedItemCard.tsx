// 저장 항목 행(단어형 · 대사형). 별로 저장 상태를 보이고, onToggleSave가 있으면 별을 눌러 저장 해제/다시 저장한다.
// 기준: Figma Saved Item(1:333 — 단어형 04-1 9:2387·04-2 9:2422, 대사형 04-2 9:2421), 명세 04-8(저장 해제), E07.
// 카드 전체를 누르면 onSelect, 별은 따로 눌린다 — 버튼 안에 버튼을 둘 수 없어 선택 버튼을 카드 뒤에 깐다(DialogueCard와 같은 방식).
// 별 버튼은 터치 영역 44px, 바깥 여백을 음수로 줄여 Figma 별 자리(16px 글자, 줄 높이 24px)를 지킨다.

type Variant = 'word' | 'sentence'

type Props = {
  variant: Variant
  japanese: string
  reading: string
  korean: string
  // 맨 아래 회색 줄('단어 · 주술회전 1기 1화', '대사 · 고죠 사토루').
  meta: string
  saved: boolean
  // 목록 안에서 쓸 때는 value + 콜백으로 넘겨 화살표 함수를 겹치지 않는다.
  value?: string
  onSelect?: (value: string) => void
  onToggleSave?: (value: string) => void
}

export function SavedItemCard({ variant, japanese, reading, korean, meta, saved, value = '', onSelect, onToggleSave }: Props) {
  function handleSelect() {
    if (onSelect !== undefined) {
      onSelect(value)
    }
  }
  function handleToggle() {
    if (onToggleSave !== undefined) {
      onToggleSave(value)
    }
  }
  const star = saved ? '★' : '☆'
  return (
    <div className="relative flex w-full items-start gap-md rounded-lg border border-border-default bg-bg-surface p-md">
      {onSelect !== undefined && <button type="button" aria-label={`${japanese} 복습`} onClick={handleSelect} className="absolute inset-0 rounded-lg" />}
      <div className="pointer-events-none relative flex min-w-0 flex-1 flex-col gap-2xs">
        {variant === 'word' ? (
          <>
            <p className="font-jp text-jp-quote font-bold text-text-primary">{japanese}</p>
            <p className="font-jp text-jp-reading text-text-secondary">
              {reading} · {korean}
            </p>
          </>
        ) : (
          <>
            <p className="font-jp text-jp-line font-medium text-text-primary">{japanese}</p>
            <p className="font-jp text-jp-reading text-text-secondary">{reading}</p>
            <p className="text-body-m text-text-secondary">{korean}</p>
          </>
        )}
        <p className="text-caption font-medium text-text-tertiary">{meta}</p>
      </div>
      {onToggleSave === undefined ? (
        <span aria-label={saved ? '저장됨' : '저장 해제됨'} className="relative text-label-l font-bold text-text-warning">
          {star}
        </span>
      ) : (
        <button
          type="button"
          aria-pressed={saved}
          aria-label={saved ? `${japanese} 저장 해제` : `${japanese} 저장`}
          onClick={handleToggle}
          className="relative -mx-[14px] -my-[10px] flex size-11 shrink-0 items-center justify-center text-label-l font-bold text-text-warning"
        >
          {star}
        </button>
      )}
    </div>
  )
}
