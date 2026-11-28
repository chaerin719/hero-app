// 06-1 채팅 목록. 학습한 캐릭터와 최근 대화, 남은 채팅 횟수. 보낼 수 없으면 06-6 광고 → 06-7 이용권(FREE) 또는 소진 안내(SUPER).
// 기준: 명세 03.6 06-1(채팅 내역 없음 안내, FREE 0회면 06-6), 02장 채팅 흐름, 06.1·06.3, Figma node 9-2802.
// Figma와 다른 곳: 목록은 학습한 캐릭터만(지금 선택 캐릭터 + 호감도·대화가 있는 캐릭터) — Figma의 게토·메구미·옷코츠 대화는 예시.
// 대화가 없으면 미리보기 자리에 안내 문구, 시각은 비운다.

import { useState } from 'react'
import { useNavigate } from 'react-router'
import { ChatAvatar } from '@/components/ui/ChatBubble'
import { Screen } from '@/components/ui/Screen'
import { findCharacter } from '@/data/content'
import { chatAccess, chatGate } from '@/domain/chat'
import type { RootState } from '@/domain/state'
import { formatChatAccess, formatRelativeTime } from '@/lib/format'
import { PATHS, chatRoomPath } from '@/lib/paths'
import { useHeroStore } from '@/lib/store'
import { useNow } from '@/lib/useNow'
import { ChatCreditFlow, type CreditNeed } from './ChatCreditFlow'

// 목록 창 상태 전이:
// | 지금 상태 | 사건                          | 다음 상태 |
// | none      | 보낼 수 있는 캐릭터 선택      | 채팅방    |
// | none      | 보낼 수 없는 캐릭터 선택      | credit    |
// | credit    | 06-7 채팅 시작하기            | 채팅방    |
// | credit    | 나중에 하기·확인              | none      |
type Dialog = { kind: 'none' } | { kind: 'credit'; need: CreditNeed; characterId: string }

// 학습한 캐릭터: 지금 선택한 캐릭터를 맨 앞에, 그 밖에 호감도나 대화 기록이 있는 캐릭터.
function learnedCharacterIds(state: RootState, selectedId: string): string[] {
  const others = new Set<string>()
  for (const grant of state.ledger) {
    others.add(grant.characterId)
  }
  for (const characterId of Object.keys(state.chats)) {
    others.add(characterId)
  }
  others.delete(selectedId)
  return [selectedId, ...others].filter((characterId) => findCharacter(characterId) !== undefined)
}

type RowProps = {
  characterId: string
  preview: string | null
  time: string
  onSelect: (characterId: string) => void
}

// Figma chat-room 카드(9:2821): 아바타 64 · 이름(일본어 18 Medium + 읽기 14) · 최근 메시지 14 · 오른쪽 시각.
function ChatRoomRow({ characterId, preview, time, onSelect }: RowProps) {
  const character = findCharacter(characterId)
  if (character === undefined) {
    return null
  }
  function handleClick() {
    onSelect(characterId)
  }
  return (
    <button
      type="button"
      onClick={handleClick}
      className="flex w-full items-start gap-md rounded-lg border border-border-default bg-bg-surface p-md text-left"
      aria-label={`${character.nameKo}와 채팅`}
    >
      <ChatAvatar src={character.avatarImage} name={character.nameKo} size={64} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex items-center gap-xs whitespace-nowrap">
          <span className="text-title-s font-medium text-text-primary">{character.nameJa}</span>
          <span className="truncate font-jp text-jp-reading text-text-tertiary">{character.nameReadingJa}</span>
        </span>
        {preview === null && <span className="text-body-m text-text-tertiary">아직 대화가 없어요.</span>}
        {preview !== null && <span className="line-clamp-2 font-jp text-jp-reading text-text-secondary">{preview}</span>}
      </span>
      <span className="shrink-0 text-caption font-medium whitespace-nowrap text-text-tertiary">{time}</span>
    </button>
  )
}

export function ChatListPage() {
  const navigate = useNavigate()
  const state = useHeroStore()
  const now = useNow()
  const [dialog, setDialog] = useState<Dialog>({ kind: 'none' })
  const user = state.user
  if (user === null) {
    return null
  }
  const access = chatAccess(state)
  const characterIds = learnedCharacterIds(state, user.selectedCharacterId)

  function handleBack() {
    navigate(PATHS.home)
  }
  function selectCharacter(characterId: string) {
    const gate = chatGate(state)
    if (gate.kind === 'open') {
      navigate(chatRoomPath(characterId))
      return
    }
    setDialog({ kind: 'credit', need: gate.kind, characterId })
  }
  function close() {
    setDialog({ kind: 'none' })
  }
  function startChat() {
    if (dialog.kind === 'credit') {
      navigate(chatRoomPath(dialog.characterId))
    }
  }

  const chip = (
    <span className="mt-xs shrink-0 rounded-[15px] bg-bg-surface-raised px-sm py-[6px] text-[13px] leading-normal font-bold whitespace-nowrap text-text-brand">
      채팅 가능 {formatChatAccess(access)}
    </span>
  )

  return (
    <Screen screenId="06-1" title="채팅 목록" titleSize="m" onBack={handleBack} right={chip}>
      <div className="flex flex-col gap-sm">
        <p className="text-body-m text-text-secondary">지금까지 함께 학습한 캐릭터와 대화할 수 있어요.</p>
        {characterIds.map(function renderRow(characterId) {
          const last = state.chats[characterId]?.messages.at(-1)
          const preview = last === undefined ? null : last.japanese
          const time = last === undefined ? '' : formatRelativeTime(Date.parse(last.at), now)
          return <ChatRoomRow key={characterId} characterId={characterId} preview={preview} time={time} onSelect={selectCharacter} />
        })}
      </div>
      {dialog.kind === 'credit' && <ChatCreditFlow need={dialog.need} characterId={dialog.characterId} onStart={startChat} onClose={close} />}
    </Screen>
  )
}
