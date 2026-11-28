// 대사 카드: 화자 · 별(문장 저장) · 일본어 원문 → 읽기 → 한국어 뜻. 지금 재생 중이거나 고른 대사는 하늘색 바탕 + 브랜드 테두리 2px.
// 기준: Figma Dialogue Card(1:295 — 03-3 9:2064 활성·9:2065 기본, 03-4 9:2112), 명세 E07(같은 표현은 토글, 하나만 저장).
// 카드 전체를 누르면 onSelect(문장/단어 보기), 별은 따로 눌린다 — 버튼 안에 버튼을 둘 수 없어 선택 버튼을 카드 뒤에 깐다.
// 별 버튼은 터치 영역 44px, 바깥 여백을 음수로 줄여 Figma 머리 줄 높이 24px·별 16px 자리를 지킨다.

type Props = {
  speaker: string
  japanese: string
  // 학습 설정에서 끈 줄은 null로 넘긴다(07-3 읽기·한국어 표시).
  reading: string | null
  korean: string | null
  active: boolean
  saved: boolean
  // 목록 안에서 쓸 때는 value + 콜백으로 넘겨 화살표 함수를 겹치지 않는다.
  value: string
  onToggleSave: (value: string) => void
  onSelect?: (value: string) => void
}

export function DialogueCard({ speaker, japanese, reading, korean, active, saved, value, onToggleSave, onSelect }: Props) {
  function handleSelect() {
    if (onSelect !== undefined) {
      onSelect(value)
    }
  }
  function handleSave() {
    onToggleSave(value)
  }
  const box = active ? 'border-2 border-border-brand bg-bg-brand-subtle' : 'border border-border-default bg-bg-surface'
  const speakerColor = active ? 'text-text-primary' : 'text-text-accent'
  const subColor = active ? 'text-text-primary' : 'text-text-secondary'
  const star = saved ? 'text-text-brand' : 'text-text-tertiary'
  return (
    <div className={`relative flex w-full flex-col gap-xs rounded-lg p-md ${box}`}>
      {onSelect !== undefined && <button type="button" aria-label={`${japanese} 문장 보기`} onClick={handleSelect} className="absolute inset-0 rounded-lg" />}
      <div className="pointer-events-none relative flex items-center justify-between font-bold whitespace-nowrap">
        <span className={`text-label-m ${speakerColor}`}>{speaker}</span>
        <button
          type="button"
          aria-pressed={saved}
          aria-label={saved ? '문장 저장 해제' : '문장 저장'}
          onClick={handleSave}
          className={`pointer-events-auto -mx-[14px] -my-[10px] flex size-11 items-center justify-center text-label-l ${star}`}
        >
          {saved ? '★' : '☆'}
        </button>
      </div>
      <p className="pointer-events-none relative font-jp text-jp-line font-medium text-text-primary">{japanese}</p>
      {reading !== null && <p className={`pointer-events-none relative font-jp text-jp-reading ${subColor}`}>{reading}</p>}
      {korean !== null && <p className={`pointer-events-none relative text-body-m ${subColor}`}>{korean}</p>}
    </div>
  )
}
