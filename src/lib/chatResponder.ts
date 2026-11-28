// 채팅 응답 교체 지점. 대본 분기 일치 → 준비 응답 / 불일치 → LLM 1회 / LLM 실패·시간 초과 → D11 유도 문장.
// 기준: architecture-decisions E1·E2, 명세 06.3·D11, design/plan.md 3절 채팅.
// 응답 모양은 대본 노드와 같다(japanese·reading·korean). 이 함수가 던지는 예외 = 화면의 '응답 실패'(차감·보상 없음, 재시도).

import { chatNodeAt, GUIDE_REPLY } from '@/data/chat'
import type { ChatLine } from '@/domain/chat'
import { matchOption } from '@/domain/chatScript'

export type ChatRequest = {
  characterId: string
  nodeId: string
  text: string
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

// TODO(5-5b): Vite 서버 미들웨어 /api/chat 호출(키는 .env, 브라우저 노출 금지), JSON {japanese, reading, korean, suggestions}.
// 지금은 LLM 없이 항상 null → D11 유도 문장.
async function askLlm(request: ChatRequest): Promise<ChatLine | null> {
  void request
  return null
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
