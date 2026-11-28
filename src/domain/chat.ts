// 채팅 이용권·광고 이용권과 채팅 완료 보상. 성공 시 이용권 차감과 +5°를 한 번에 반영한다.
// 기준: 명세 06.1 요금제, 06.3 채팅 및 광고, 05.1(chatRequestId 유일), E08·E09, QA Q23·Q25·Q26.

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

// 채팅을 보낼 수 있는지: FREE 0회 → 광고(06-6), SUPER 0회 → 다음 날·PREMIUM 안내(06.3).
export type ChatGate = { kind: 'open' } | { kind: 'needAd' } | { kind: 'dailyLimit' }

export type CompleteChatResult = { kind: 'completed' } | { kind: 'noCredit' } | { kind: 'duplicate' }

export type AdResult = { kind: 'granted' } | { kind: 'duplicate' } | { kind: 'limitReached' }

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

export function chatGate(state: RootState): ChatGate {
  const access = chatAccess(state)
  if (access.kind === 'unlimited' || access.remaining > 0) {
    return { kind: 'open' }
  }
  if (requireUser(state).planId === 'SUPER') {
    return { kind: 'dailyLimit' }
  }
  return { kind: 'needAd' }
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

// 채팅 요청 상태(draft → pending → failed)는 화면이 가진다. 이 함수는 정상 응답 때만 호출한다.
// 같은 requestId 재요청(재시도·연속 호출)은 원장 키가 막아 차감·지급이 다시 일어나지 않는다(06.3, Q24).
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

export function adsWatchedToday(state: RootState): number {
  return state.completedAdIdsToday.length
}

// 광고 정상 완료 → FREE 채팅 이용권 +1. adId별 1회(같은 광고 완료 연속 호출은 무지급), 하루 5회까지(Q25).
// 중단한 광고는 이 함수를 부르지 않는다(06.3 중단 시 둘 다 미증가).
export function grantAdCredit(state: RootState, adId: string): { state: RootState; result: AdResult } {
  if (state.completedAdIdsToday.includes(adId)) {
    return { state, result: { kind: 'duplicate' } }
  }
  if (adsWatchedToday(state) >= DAILY_AD_LIMIT) {
    return { state, result: { kind: 'limitReached' } }
  }
  const wallet = { ...state.wallet, freeChatCredits: state.wallet.freeChatCredits + 1 }
  const completedAdIdsToday = [...state.completedAdIdsToday, adId]
  return { state: { ...state, wallet, completedAdIdsToday }, result: { kind: 'granted' } }
}
