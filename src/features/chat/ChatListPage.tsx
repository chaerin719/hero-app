// 06-1 채팅 목록. 캐릭터와 최근 대화, 이용 가능 횟수. FREE 0회면 06-6 광고 → 06-7 이용권 → 06-2 채팅방.
// 기준: 명세 03.6 06-1, 02장 채팅 흐름, 06.1·06.3, Figma node 9-2802.
// TODO(5-5): SUPER 소진 시 다음 날/PREMIUM 안내, Figma 목록 디자인.

import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Card, ListRow } from '@/components/ui/Card'
import { Screen } from '@/components/ui/Screen'
import { characterName } from '@/data/content'
import { chatAccess, type ChatAccess } from '@/domain/chat'
import { PATHS, chatRoomPath } from '@/lib/paths'
import { useHeroStore } from '@/lib/store'
import { AdModal } from './AdModal'
import { ChatCreditModal } from './ChatCreditModal'

// 목록 모달 상태 전이:
// | 지금 상태 | 사건                         | 다음 상태 |
// | none      | FREE 0회에서 캐릭터 선택     | ad        |
// | ad        | 광고 완료(+1회)              | credit    |
// | ad·credit | 닫기                         | none      |
// | credit    | 채팅 시작                    | 채팅방    |
type Dialog = { kind: 'none' } | { kind: 'ad'; characterId: string } | { kind: 'credit'; characterId: string }

function accessText(access: ChatAccess): string {
  if (access.kind === 'unlimited') {
    return '무제한'
  }
  return `${access.remaining}회`
}

export function ChatListPage() {
  const navigate = useNavigate()
  const state = useHeroStore()
  const [dialog, setDialog] = useState<Dialog>({ kind: 'none' })
  const user = state.user
  if (user === null) {
    return null
  }
  const access = chatAccess(state)
  const characterIds = [user.selectedCharacterId, ...Object.keys(state.chats).filter((id) => id !== user.selectedCharacterId)]

  function handleBack() {
    navigate(PATHS.home)
  }
  function selectCharacter(characterId: string) {
    const needsAd = user !== null && user.planId === 'FREE' && access.kind === 'count' && access.remaining === 0
    if (needsAd) {
      setDialog({ kind: 'ad', characterId })
      return
    }
    navigate(chatRoomPath(characterId))
  }
  function close() {
    setDialog({ kind: 'none' })
  }
  function showCredit() {
    if (dialog.kind === 'ad') {
      setDialog({ kind: 'credit', characterId: dialog.characterId })
    }
  }
  function startChat() {
    if (dialog.kind === 'credit') {
      navigate(chatRoomPath(dialog.characterId))
    }
  }

  return (
    <Screen screenId="06-1" title="AI 채팅" onBack={handleBack}>
      <Card className="flex items-center justify-between">
        <span className="text-body-m text-text-tertiary">남은 채팅</span>
        <span className="text-title-m font-bold text-text-brand">{accessText(access)}</span>
      </Card>
      <div className="mt-md flex flex-col gap-sm">
        {characterIds.map((characterId) => (
          <ListRow
            key={characterId}
            value={characterId}
            title={characterName(characterId)}
            subtitle={state.chats[characterId]?.messages.at(-1)?.japanese ?? '아직 대화가 없어요'}
            onSelect={selectCharacter}
            trailing="›"
          />
        ))}
      </div>
      {dialog.kind === 'ad' && <AdModal adsToday={state.wallet.adsCompletedToday} onCompleted={showCredit} onClose={close} />}
      {dialog.kind === 'credit' && <ChatCreditModal credits={state.wallet.freeChatCredits} onStart={startChat} onClose={close} />}
    </Screen>
  )
}
