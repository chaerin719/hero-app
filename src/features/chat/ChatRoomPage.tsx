// 06-2 채팅방 · 06-3 번역 열림 · 06-4 AI 추천 답장 · 06-5 입력 중(같은 경로의 UI 상태).
// 기준: 명세 03.6 06-2~06-5, 06.3(메시지 1 + 정상 응답 1 = 1회, 대기 중 다른 요청 차단, 실패 시 무차감·재시도),
// D01(1~500자), architecture-decisions B12·E1(ChatResponder 교체 지점), Figma node 9-2860~9-3023.
// TODO(5-5): Figma 말풍선 디자인, 실패 표시 문구, LLM 연동.

import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { Button } from '@/components/ui/Button'
import { characterName, findCharacter } from '@/data/content'
import { firstNodeId, type ChatLine } from '@/data/chat'
import type { ChatMessage } from '@/domain/state'
import { chatResponder, suggestionsAt } from '@/lib/chatResponder'
import { APP_CONFIG } from '@/lib/config'
import { PATHS } from '@/lib/paths'
import { useHeroStore } from '@/lib/store'

// 요청 상태 전이:
// | 지금 상태 | 사건                   | 다음 상태 |
// | draft     | 전송                   | pending   |
// | pending   | 정상 응답 → 차감·+5°   | draft     |
// | pending   | 응답 실패              | failed    |
// | pending   | 이용권 없음            | noCredit  |
// | failed    | 재시도(같은 requestId) | pending   |
type Request =
  | { kind: 'draft' }
  | { kind: 'pending' }
  | { kind: 'failed'; text: string; requestId: string }
  | { kind: 'noCredit' }

type Panel = { kind: 'closed' } | { kind: 'suggestions' }

type BubbleProps = {
  message: ChatMessage
  translated: boolean
  onToggle: (messageId: string) => void
}

function Bubble({ message, translated, onToggle }: BubbleProps) {
  function handleToggle() {
    onToggle(message.id)
  }
  if (message.role === 'user') {
    return (
      <div className="ml-auto max-w-[80%] rounded-lg rounded-br-none bg-bg-brand p-sm text-text-on-brand">
        <p className="font-jp text-jp-body whitespace-pre-line">{message.japanese}</p>
      </div>
    )
  }
  return (
    <div className="max-w-[85%] rounded-lg rounded-bl-none bg-bg-surface p-sm">
      <p className="font-jp text-jp-body whitespace-pre-line">{message.japanese}</p>
      {translated && <p className="mt-2xs text-body-m whitespace-pre-line text-text-tertiary">{message.korean}</p>}
      <button type="button" onClick={handleToggle} className="mt-2xs text-label-m text-text-brand">
        {translated ? '번역 닫기' : '번역'}
      </button>
    </div>
  )
}

type SuggestionProps = {
  line: ChatLine
  onPick: (line: ChatLine) => void
}

function Suggestion({ line, onPick }: SuggestionProps) {
  function handleClick() {
    onPick(line)
  }
  return (
    <button type="button" onClick={handleClick} className="w-full rounded-lg bg-bg-surface-raised p-sm text-left">
      <span className="block font-jp text-jp-body">{line.japanese}</span>
      <span className="block text-body-m text-text-tertiary">{line.korean}</span>
    </button>
  )
}

export function ChatRoomPage() {
  const navigate = useNavigate()
  const { characterId = '' } = useParams()
  const thread = useHeroStore((store) => store.chats[characterId])
  const completeChat = useHeroStore((store) => store.completeChat)
  const [text, setText] = useState('')
  const [request, setRequest] = useState<Request>({ kind: 'draft' })
  const [panel, setPanel] = useState<Panel>({ kind: 'closed' })
  const [translatedIds, setTranslatedIds] = useState<string[]>([])

  if (findCharacter(characterId) === undefined) {
    return <Navigate to={PATHS.chat} replace />
  }

  const nodeId = thread?.currentNodeId ?? firstNodeId(characterId)
  const messages = thread?.messages ?? []
  const suggestions = suggestionsAt(nodeId)
  const trimmed = text.trim()
  const canSend = request.kind !== 'pending' && trimmed.length > 0 && trimmed.length <= APP_CONFIG.chatMessageMax

  async function send(input: string, requestId: string) {
    setRequest({ kind: 'pending' })
    setPanel({ kind: 'closed' })
    try {
      const response = await chatResponder.respond({ characterId, nodeId, text: input })
      const suggested = suggestions.find((line) => line.japanese === input)
      const userMessage = suggested ?? { japanese: input, reading: '', korean: '' }
      const result = completeChat({ requestId, characterId, nextNodeId: response.nextNodeId, userMessage, reply: response.reply })
      if (result.kind === 'noCredit') {
        setRequest({ kind: 'noCredit' })
        return
      }
      setText('')
      setRequest({ kind: 'draft' })
    } catch {
      setRequest({ kind: 'failed', text: input, requestId })
    }
  }

  function handleSend() {
    if (!canSend) {
      return
    }
    void send(trimmed, crypto.randomUUID())
  }
  function retry() {
    if (request.kind === 'failed') {
      void send(request.text, request.requestId)
    }
  }
  function toggleTranslation(messageId: string) {
    if (translatedIds.includes(messageId)) {
      setTranslatedIds(translatedIds.filter((id) => id !== messageId))
      return
    }
    setTranslatedIds([...translatedIds, messageId])
  }
  function toggleSuggestions() {
    setPanel(panel.kind === 'closed' ? { kind: 'suggestions' } : { kind: 'closed' })
  }
  function pickSuggestion(line: ChatLine) {
    setText(line.japanese)
    setPanel({ kind: 'closed' })
  }
  function handleBack() {
    navigate(PATHS.chat)
  }
  function openChatList() {
    navigate(PATHS.chat)
  }

  let screenId = '06-2'
  if (translatedIds.length > 0) {
    screenId = '06-3'
  }
  if (text.length > 0) {
    screenId = '06-5'
  }
  if (panel.kind === 'suggestions') {
    screenId = '06-4'
  }

  return (
    <div className="flex h-full flex-col bg-bg-base" data-screen={screenId}>
      <header className="flex h-14 shrink-0 items-center gap-xs px-md">
        <button type="button" aria-label="뒤로" className="h-11 w-11 text-title-m" onClick={handleBack}>
          ‹
        </button>
        <h1 className="flex-1 text-title-s font-medium">{characterName(characterId)}</h1>
      </header>

      <div className="flex flex-1 flex-col gap-sm overflow-y-auto px-md pb-md">
        {messages.length === 0 && <p className="py-xl text-center text-body-m text-text-tertiary">일본어로 먼저 말을 걸어 보세요.</p>}
        {messages.map((message) => (
          <Bubble key={message.id} message={message} translated={translatedIds.includes(message.id)} onToggle={toggleTranslation} />
        ))}
        {request.kind === 'pending' && <p className="text-body-m text-text-tertiary">{characterName(characterId)}가 입력 중…</p>}
        {request.kind === 'failed' && (
          <div className="flex items-center gap-sm text-body-m text-text-error">
            응답을 받지 못했어요.
            <Button variant="secondary" onClick={retry}>
              다시 시도
            </Button>
          </div>
        )}
        {request.kind === 'noCredit' && (
          <div className="flex items-center gap-sm text-body-m text-text-warning">
            남은 채팅이 없어요.
            <Button variant="secondary" onClick={openChatList}>
              이용권 받기
            </Button>
          </div>
        )}
      </div>

      {panel.kind === 'suggestions' && (
        <div className="flex flex-col gap-xs border-t border-border-default bg-bg-surface p-sm">
          {suggestions.length === 0 && <p className="text-body-m text-text-tertiary">추천할 답장이 없어요. 자유롭게 입력해 보세요.</p>}
          {suggestions.map((line) => (
            <Suggestion key={line.japanese} line={line} onPick={pickSuggestion} />
          ))}
        </div>
      )}

      <div className="flex shrink-0 items-center gap-xs border-t border-border-default bg-bg-surface p-sm pb-[calc(var(--spacing-sm)+env(safe-area-inset-bottom))]">
        <button type="button" aria-label="추천 답장" aria-pressed={panel.kind === 'suggestions'} onClick={toggleSuggestions} className="h-11 rounded-full px-sm text-label-m text-text-accent">
          추천
        </button>
        <input
          value={text}
          maxLength={APP_CONFIG.chatMessageMax}
          onChange={(event) => setText(event.target.value)}
          placeholder="일본어로 입력"
          aria-label="메시지"
          className="h-11 flex-1 rounded-full border border-border-default px-md font-jp text-jp-body"
        />
        <Button disabled={!canSend} onClick={handleSend}>
          전송
        </Button>
      </div>
    </div>
  )
}
