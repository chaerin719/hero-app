// 채팅 이용권과 채팅 완료 보상. 성공 시 이용권 차감과 +5°를 한 번에 반영한다.
// 기준: 명세 06.1 요금제, 06.3 채팅 및 광고, 05.1(chatRequestId 유일), QA Q23·Q25·Q26.

import { grantAffinity } from './affinity'
import { requireUser, type RootState, type Wallet } from './state'

export const DAILY_AD_LIMIT = 5

export const CHAT_REWARD = 5

export type ChatLine = {
  japanese: string
  reading: string
  korean: string
}

export type ChatExchange = {
  requestId: string
  characterId: string
  nextNodeId: string
  userMessage: ChatLine
  reply: ChatLine
}

export type ChatAccess = { kind: 'unlimited' } | { kind: 'count'; remaining: number }

export type CompleteChatResult = { kind: 'completed' } | { kind: 'noCredit' } | { kind: 'duplicate' }

export type AdResult = { kind: 'granted' } | { kind: 'limitReached' }

export function chatAccess(state: RootState): ChatAccess {
  const plan = requireUser(state).planId
  if (plan === 'PREMIUM') {
    return { kind: 'unlimited' }
  }
  if (plan === 'SUPER') {
    return { kind: 'count', remaining: state.wallet.superChatRemaining }
  }
  return { kind: 'count', remaining: state.wallet.freeChatCredits }
}

// FREE는 광고 이용권, SUPER는 일일 5회에서 차감, PREMIUM은 차감 없음. 부족하면 null.
function spendChat(state: RootState): Wallet | null {
  const plan = requireUser(state).planId
  const wallet = state.wallet
  if (plan === 'PREMIUM') {
    return wallet
  }
  if (plan === 'SUPER') {
    if (wallet.superChatRemaining <= 0) {
      return null
    }
    return { ...wallet, superChatRemaining: wallet.superChatRemaining - 1 }
  }
  if (wallet.freeChatCredits <= 0) {
    return null
  }
  return { ...wallet, freeChatCredits: wallet.freeChatCredits - 1 }
}

// 채팅 요청 상태(draft → pending → success|failed)는 화면이 가진다. 이 함수는 success 때만 호출한다.
export function completeChat(
  state: RootState,
  exchange: ChatExchange,
  nowMs: number,
): { state: RootState; result: CompleteChatResult } {
  const rewardKey = `chat:${exchange.requestId}`
  const duplicate = state.ledger.some((grant) => grant.key === rewardKey)
  if (duplicate) {
    return { state, result: { kind: 'duplicate' } }
  }
  const wallet = spendChat(state)
  if (wallet === null) {
    return { state, result: { kind: 'noCredit' } }
  }

  const at = new Date(nowMs).toISOString()
  const thread = state.chats[exchange.characterId] ?? { currentNodeId: exchange.nextNodeId, messages: [] }
  const messages = [
    ...thread.messages,
    { id: `${exchange.requestId}:user`, role: 'user' as const, ...exchange.userMessage, at },
    { id: `${exchange.requestId}:reply`, role: 'character' as const, ...exchange.reply, at },
  ]
  const chats = { ...state.chats, [exchange.characterId]: { currentNodeId: exchange.nextNodeId, messages } }
  const granted = grantAffinity(
    { ...state, wallet, chats },
    { key: rewardKey, kind: 'CHAT', characterId: exchange.characterId, amount: CHAT_REWARD },
    nowMs,
  )
  return { state: granted.state, result: { kind: 'completed' } }
}

// 광고 시청 완료 → FREE 채팅 이용권 +1, 하루 5회까지.
// TODO(5-5): adId별 1회 지급(연속 호출 중복 방지).
export function grantAdCredit(state: RootState): { state: RootState; result: AdResult } {
  if (state.wallet.adsCompletedToday >= DAILY_AD_LIMIT) {
    return { state, result: { kind: 'limitReached' } }
  }
  const wallet = {
    ...state.wallet,
    freeChatCredits: state.wallet.freeChatCredits + 1,
    adsCompletedToday: state.wallet.adsCompletedToday + 1,
  }
  return { state: { ...state, wallet }, result: { kind: 'granted' } }
}
