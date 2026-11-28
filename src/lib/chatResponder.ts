// 채팅 응답 교체 지점. 대본 분기 일치 → 준비 응답 / 불일치 → LLM 1회 / LLM 실패·시간 초과 → D11 유도 문장.
// 기준: architecture-decisions E1·E2, 명세 06.3·D11, design/plan.md 3절 채팅.
// 응답 모양은 대본 노드와 같다(japanese·reading·korean). 이 함수가 던지는 예외 = 화면의 '응답 실패'(차감·보상 없음, 재시도).
// 실패 기준(5-5b-4): /api/chat이 열리지 않음·HTTP 오류·응답 모양 오류·브라우저 쪽 시간 초과 = 응답 실패.
// LLM 쪽 문제(키 없음·LLM 시간 초과·제공자 오류·형식 오류)는 서버가 'unavailable'로 알려 D11 유도 문장으로 정상 처리한다.

import { chatNodeAt, GUIDE_REPLY } from '@/data/chat'
import type { ChatLine } from '@/domain/chat'
import { parseChatApiResponse, type ChatHistoryItem } from '@/domain/chatApi'
import { matchOption } from '@/domain/chatScript'

export type ChatRequest = {
  characterId: string
  nodeId: string
  text: string
  // LLM 맥락용 최근 대화(domain/chatApi recentChatHistory). 대본 일치 판정에는 쓰지 않는다.
  history: ChatHistoryItem[]
}

export type ChatResponse = {
  source: 'script' | 'llm' | 'guide'
  // 대본과 맞으면 선택지 대사(읽기·해석 포함), 아니면 입력 그대로(해석 없음).
  userMessage: ChatLine
  reply: ChatLine
  // 자유 입력 뒤에도 대본 위치는 유지한다(plan.md 3절). 대본 일치일 때만 다음 노드로 간다.
  nextNodeId: string
}

export interface ChatResponder {
  respond(request: ChatRequest): Promise<ChatResponse>
}

// 서버 LLM 시간 초과(server/chatApi 8초)보다 길게 둔다. 이 시간 안에 서버가 아무 답도 없으면 응답 실패.
const API_TIMEOUT_MS = 12000

// Vite 서버 미들웨어 /api/chat 호출(키는 서버 .env에만). 답이 있으면 그 대사, LLM을 못 쓰면 null(D11). 그 밖은 예외.
async function askLlm(request: ChatRequest): Promise<ChatLine | null> {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ characterId: request.characterId, text: request.text, history: request.history }),
    signal: AbortSignal.timeout(API_TIMEOUT_MS),
  })
  if (!response.ok) {
    throw new Error(`/api/chat HTTP ${response.status}`)
  }
  const parsed = parseChatApiResponse(await response.json())
  if (parsed === null) {
    throw new Error('/api/chat 응답 모양 오류')
  }
  if (parsed.kind === 'unavailable') {
    return null
  }
  return parsed.reply
}

async function respond(request: ChatRequest): Promise<ChatResponse> {
  const node = chatNodeAt(request.characterId, request.nodeId)
  const option = matchOption(node, request.text)
  if (option !== null) {
    const next = chatNodeAt(request.characterId, option.nextId)
    return { source: 'script', userMessage: option.line, reply: next.line, nextNodeId: next.id }
  }
  const userMessage = { japanese: request.text, reading: '', korean: '' }
  const generated = await askLlm(request)
  if (generated !== null) {
    return { source: 'llm', userMessage, reply: generated, nextNodeId: node.id }
  }
  return { source: 'guide', userMessage, reply: GUIDE_REPLY, nextNodeId: node.id }
}

export const chatResponder: ChatResponder = { respond }
