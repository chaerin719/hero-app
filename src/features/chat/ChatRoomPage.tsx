// 06-2 채팅방 · 06-3 번역 열림 · 06-4 AI 추천 답장 · 06-5 입력 중(같은 경로의 UI 상태).
// 기준: 명세 03.6 06-2~06-5, 06.3(메시지 1 + 정상 응답 1 = 1회, 대기 중 다른 요청 차단, 실패 시 무차감·재시도, 같은 requestId 이중 지급 방지),
// E08(공백·길이 초과·응답 실패), D01(1~500자), D11, architecture-decisions B12·E1, Figma node 9-2860·9-2913·9-2966·9-3023.
// Figma와 다른 곳: 머리의 검색·메뉴 아이콘과 입력창 마이크는 명세에 기능이 없어 그리지 않았다(누르면 아무 일도 없는 버튼을 두지 않음).
// 추천 답장은 지금 대본 노드의 선택지(Figma 예시 문장 대신 seed 대본의 사용자 대사).

import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { BackButton } from '@/components/ui/BackButton'
import { Button } from '@/components/ui/Button'
import { ChatAvatar, ChatBubble } from '@/components/ui/ChatBubble'
import { MaskIcon } from '@/components/ui/MaskIcon'
import { chatNodeAt, startNodeOf } from '@/data/chat'
import { findCharacter, type Character } from '@/data/content'
import { chatAccess, chatGate } from '@/domain/chat'
import { recentChatHistory } from '@/domain/chatApi'
import type { ChatOption } from '@/domain/chatScript'
import type { ChatMessage } from '@/domain/state'
import { kstDateKey } from '@/domain/time'
import { chatResponder } from '@/lib/chatResponder'
import { APP_CONFIG } from '@/lib/config'
import { formatChatAccess, formatChatDate } from '@/lib/format'
import { PATHS } from '@/lib/paths'
import { clock, useHeroStore } from '@/lib/store'
import { ChatCreditFlow, type CreditNeed } from './ChatCreditFlow'

// 요청 상태 전이:
// | 지금 상태       | 사건                         | 다음 상태                    |
// | draft           | 전송(이용권 있음)            | pending(새 requestId)        |
// | draft·failed    | 전송(이용권 없음)            | 그대로 + 이용권 창           |
// | pending         | 정상 응답 → 차감·+5°         | draft                        |
// | pending         | 응답 실패                    | failed(같은 글·requestId)    |
// | failed          | 다시 시도                    | pending(같은 requestId)      |
// | failed          | 새 메시지 전송               | pending(새 requestId)        |
// 실패한 요청은 저장하지 않는다: 화면에만 남고 차감·보상이 없다.
type Request = { kind: 'draft' } | { kind: 'pending'; text: string; requestId: string } | { kind: 'failed'; text: string; requestId: string }

// | 지금 상태 | 사건                 | 다음 상태   |
// | closed    | 추천 버튼            | suggestions |
// | suggestions | 추천 버튼·답장 고름·전송 | closed   |
type Panel = { kind: 'closed' } | { kind: 'suggestions' }

type Dialog = { kind: 'none' } | { kind: 'credit'; need: CreditNeed }

// 말풍선 번역 토글 키. 첫 인사와 화면에만 있는 대기·실패 말풍선도 같은 목록으로 센다.
const GREETING_ID = 'greeting'
const OUTGOING_ID = 'outgoing'

type CharacterRowProps = {
  character: Character
  children: ReactNode
}

// Figma message/character(9:2880): 아바타 44 + 간격 8 + 이름표(읽기, 보라) 위 말풍선.
function CharacterRow({ character, children }: CharacterRowProps) {
  return (
    <div className="flex w-full items-start gap-xs">
      <ChatAvatar src={character.avatarImage} name={character.nameKo} size={44} />
      <div className="flex min-w-0 flex-col items-start gap-2xs">
        <span className="font-jp text-jp-reading text-text-accent">{character.nameReadingJa}</span>
        {children}
      </div>
    </div>
  )
}

function DateDivider({ dateKey }: { dateKey: string }) {
  return <p className="w-full text-center text-caption font-medium text-text-tertiary">{formatChatDate(dateKey)}</p>
}

type SuggestionProps = {
  option: ChatOption
  onPick: (option: ChatOption) => void
}

// Figma 06-4 추천 답장 버튼(9:2995 — Secondary 버튼 52px, 일본어만).
function SuggestionButton({ option, onPick }: SuggestionProps) {
  function handleClick() {
    onPick(option)
  }
  return (
    <Button variant="secondary" block onClick={handleClick} className="py-sm font-jp">
      {option.line.japanese}
    </Button>
  )
}

export function ChatRoomPage() {
  const navigate = useNavigate()
  const { characterId = '' } = useParams()
  const state = useHeroStore()
  const completeChat = useHeroStore((store) => store.completeChat)
  const [text, setText] = useState('')
  const [request, setRequest] = useState<Request>({ kind: 'draft' })
  const [panel, setPanel] = useState<Panel>({ kind: 'closed' })
  const [dialog, setDialog] = useState<Dialog>({ kind: 'none' })
  const [translatedIds, setTranslatedIds] = useState<string[]>([])
  const bottomRef = useRef<HTMLDivElement>(null)

  const thread = state.chats[characterId]
  const messageCount = thread?.messages.length ?? 0
  useEffect(
    function scrollToLatest() {
      bottomRef.current?.scrollIntoView({ block: 'end' })
    },
    [messageCount, request.kind],
  )

  const character = findCharacter(characterId)
  if (character === undefined || state.user === null) {
    return <Navigate to={PATHS.chat} replace />
  }

  const node = chatNodeAt(characterId, thread?.currentNodeId)
  const greeting = startNodeOf(characterId).line
  const messages = thread?.messages ?? []
  const trimmed = text.trim()
  const canSend = request.kind !== 'pending' && trimmed.length > 0 && trimmed.length <= APP_CONFIG.chatMessageMax
  const firstDateKey = messages[0] === undefined ? kstDateKey(clock.now()) : kstDateKey(Date.parse(messages[0].at))

  async function send(input: string, requestId: string) {
    const gate = chatGate(useHeroStore.getState())
    if (gate.kind !== 'open') {
      setDialog({ kind: 'credit', need: gate.kind })
      return
    }
    setRequest({ kind: 'pending', text: input, requestId })
    setPanel({ kind: 'closed' })
    setText('')
    try {
      const response = await chatResponder.respond({ characterId, nodeId: node.id, text: input, history: recentChatHistory(greeting.japanese, messages) })
      const result = completeChat({ requestId, characterId, nextNodeId: response.nextNodeId, userMessage: response.userMessage, reply: response.reply })
      const after = chatGate(useHeroStore.getState())
      if (result.kind === 'noCredit' && after.kind !== 'open') {
        setText(input)
        setRequest({ kind: 'draft' })
        setDialog({ kind: 'credit', need: after.kind })
        return
      }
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
  function pickSuggestion(option: ChatOption) {
    setText(option.line.japanese)
    setPanel({ kind: 'closed' })
  }
  function handleBack() {
    navigate(PATHS.chat)
  }
  function closeDialog() {
    setDialog({ kind: 'none' })
  }
  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    // 한글·일본어 조합 중 Enter는 글자 확정이라 보내지 않는다.
    if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
      handleSend()
    }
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

  const suggestionsOpen = panel.kind === 'suggestions'
  const outgoing = request.kind === 'draft' ? null : request

  return (
    <div className="flex h-full flex-col bg-bg-base" data-screen={screenId}>
      <header className="flex shrink-0 items-center gap-sm border-b border-border-default bg-bg-surface px-lg pt-[54px] pb-[10px]">
        <BackButton onBack={handleBack} />
        <div className="flex min-w-0 flex-1 flex-col whitespace-nowrap">
          <h1 className="text-title-m font-bold text-text-primary">{character.nameJa}</h1>
          <p className="font-jp text-[12px] leading-[20px] text-text-secondary">
            {character.nameReadingJa} · 채팅 {formatChatAccess(chatAccess(state))}
          </p>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-[14px] overflow-y-auto px-[30px] pt-md pb-md">
        <DateDivider dateKey={firstDateKey} />
        <CharacterRow character={character}>
          <ChatBubble
            side="character"
            japanese={greeting.japanese}
            korean={greeting.korean}
            translated={translatedIds.includes(GREETING_ID)}
            value={GREETING_ID}
            onToggle={toggleTranslation}
          />
        </CharacterRow>
        {messages.map(function renderMessage(message: ChatMessage, index: number) {
          const previous = messages[index - 1]
          const dateKey = kstDateKey(Date.parse(message.at))
          const newDay = previous !== undefined && kstDateKey(Date.parse(previous.at)) !== dateKey
          const bubble = (
            <ChatBubble
              side={message.role === 'user' ? 'user' : 'character'}
              japanese={message.japanese}
              korean={message.korean}
              translated={translatedIds.includes(message.id)}
              value={message.id}
              onToggle={toggleTranslation}
            />
          )
          return (
            <div key={message.id} className="flex w-full flex-col gap-[14px]">
              {newDay && <DateDivider dateKey={dateKey} />}
              {message.role === 'user' ? <div className="flex w-full justify-end">{bubble}</div> : <CharacterRow character={character}>{bubble}</CharacterRow>}
            </div>
          )
        })}
        {outgoing !== null && (
          <div className={`flex w-full justify-end ${outgoing.kind === 'pending' ? 'opacity-70' : ''}`}>
            <ChatBubble
              side="user"
              japanese={outgoing.text}
              korean=""
              translated={translatedIds.includes(OUTGOING_ID)}
              value={OUTGOING_ID}
              onToggle={toggleTranslation}
            />
          </div>
        )}
        {outgoing?.kind === 'pending' && (
          <CharacterRow character={character}>
            <div className="flex items-center gap-2xs rounded-tl-lg rounded-tr-lg rounded-br-lg rounded-bl-sm border border-border-default bg-bg-surface-raised px-md py-sm" aria-label="입력 중">
              <span className="size-2 animate-pulse rounded-full bg-text-tertiary" />
              <span className="size-2 animate-pulse rounded-full bg-text-tertiary [animation-delay:200ms]" />
              <span className="size-2 animate-pulse rounded-full bg-text-tertiary [animation-delay:400ms]" />
            </div>
          </CharacterRow>
        )}
        {outgoing?.kind === 'failed' && (
          <div className="flex w-full flex-col items-end gap-xs text-right" role="alert">
            <p className="text-body-m text-text-error">응답을 받지 못했어요. 이용권은 차감되지 않았어요.</p>
            <Button variant="secondary" onClick={retry} className="min-h-11 px-md">
              다시 시도
            </Button>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="flex shrink-0 flex-col gap-[10px] px-[30px] pt-xs pb-[40px]">
        {suggestionsOpen && (
          <>
            <p className="text-label-m font-bold text-text-brand">AI 추천 답장</p>
            {node.options.length === 0 && <p className="text-body-m text-text-tertiary">지금은 추천할 답장이 없어요. 자유롭게 입력해 보세요.</p>}
            {node.options.map(function renderSuggestion(option) {
              return <SuggestionButton key={option.nextId} option={option} onPick={pickSuggestion} />
            })}
          </>
        )}
        <div
          className={`flex h-14 items-center gap-xs rounded-[28px] bg-bg-surface px-xs shadow-[0_8px_12px_rgba(0,0,0,0.35)] ${suggestionsOpen ? 'border-2 border-border-brand' : 'border border-border-default'}`}
        >
          <button
            type="button"
            aria-label="AI 추천 답장"
            aria-pressed={suggestionsOpen}
            onClick={toggleSuggestions}
            className={`flex size-10 shrink-0 items-center justify-center rounded-full ${suggestionsOpen ? 'bg-bg-brand text-text-on-brand' : 'border border-border-brand bg-bg-brand-subtle text-text-brand'}`}
          >
            <MaskIcon src="/assets/icon/ai_suggest.svg" width={17.3083} height={17.95} />
          </button>
          <input
            value={text}
            maxLength={APP_CONFIG.chatMessageMax}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="메시지를 입력하세요"
            aria-label="메시지"
            className="h-full min-w-0 flex-1 bg-transparent text-body-l text-text-primary outline-none placeholder:text-text-tertiary"
          />
          {trimmed.length > 0 && (
            <button
              type="button"
              aria-label="보내기"
              disabled={!canSend}
              onClick={handleSend}
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-bg-brand text-text-on-brand disabled:bg-bg-overlay"
            >
              <MaskIcon src="/assets/icon/send.svg" width={14.8333} height={14.8333} />
            </button>
          )}
        </div>
      </div>
      {dialog.kind === 'credit' && <ChatCreditFlow need={dialog.need} characterId={characterId} onStart={closeDialog} onClose={closeDialog} />}
    </div>
  )
}
