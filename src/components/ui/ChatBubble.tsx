// 채팅 말풍선: 일본어 원문 + '번역 보기/닫기' 토글. 캐릭터는 왼쪽 아바타·이름표, 사용자는 오른쪽 브랜드색.
// 기준: Figma Chat Bubble(1:406 — 06-2 9:2882 캐릭터·9:2883 사용자, 06-3 9:2935 번역 열림), 명세 03.6 06-3(번역 데이터 미존재 안내).
// 말풍선 폭은 Figma처럼 290px 고정(아바타 44 + 간격 8 + 290 = 본문 폭 342).

import type { ReactNode } from 'react'
import { FallbackImage } from './FallbackImage'

type Side = 'character' | 'user'

type BubbleProps = {
  side: Side
  japanese: string
  korean: string
  translated: boolean
  // 번역 토글. 목록 안에서 쓰므로 value + onToggle로 넘긴다.
  value: string
  onToggle: (value: string) => void
  // 아래에 덧붙일 줄(사용자 말풍선의 전송 실패 안내 등).
  footer?: ReactNode
}

const BUBBLE_CLASS: Record<Side, string> = {
  character: 'rounded-tl-lg rounded-tr-lg rounded-br-lg rounded-bl-sm border border-border-default bg-bg-surface-raised text-text-primary',
  user: 'rounded-tl-lg rounded-tr-lg rounded-bl-lg rounded-br-sm bg-bg-brand text-text-on-brand',
}

const TRANSLATION_CLASS: Record<Side, string> = {
  character: 'text-text-secondary',
  user: 'text-text-on-brand',
}

const TOGGLE_CLASS: Record<Side, string> = {
  character: 'text-text-brand',
  user: 'text-text-on-brand',
}

export function ChatBubble({ side, japanese, korean, translated, value, onToggle, footer }: BubbleProps) {
  function handleToggle() {
    onToggle(value)
  }
  const translation = korean.length > 0 ? korean : '번역 정보가 없는 메시지예요.'
  return (
    <div className={`flex w-[290px] max-w-full flex-col items-start gap-xs px-md py-sm ${BUBBLE_CLASS[side]}`}>
      <p className="w-full font-jp text-jp-body break-words whitespace-pre-line">{japanese}</p>
      {translated && <p className={`w-full text-body-m whitespace-pre-line ${TRANSLATION_CLASS[side]}`}>{translation}</p>}
      <button type="button" onClick={handleToggle} aria-expanded={translated} className={`text-label-m font-bold ${TOGGLE_CLASS[side]}`}>
        {translated ? '번역 닫기' : '번역 보기'}
      </button>
      {footer}
    </div>
  )
}

type AvatarProps = {
  src: string | null
  name: string
  size: number
}

// 둥근 캐릭터 얼굴(06-1 64px, 06-2 44px). 그림이 없으면 이름 첫 글자.
export function ChatAvatar({ src, name, size }: AvatarProps) {
  const fallback = <span className="flex size-full items-center justify-center bg-bg-surface-raised text-label-m font-bold text-text-brand">{name.slice(0, 1)}</span>
  return (
    <span className="block shrink-0 overflow-hidden rounded-full border border-border-default" style={{ width: size, height: size }}>
      <FallbackImage src={src} alt="" className="size-full object-cover" fallback={fallback} />
    </span>
  )
}
