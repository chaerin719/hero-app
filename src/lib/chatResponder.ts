// 채팅 응답 교체 지점. 대본 분기 일치 → 준비 응답 / 불일치 → LLM 1회 / 실패·시간 초과 → D11 유도 문장.
// 기준: architecture-decisions E1·E2, 명세 06.3·D11, design/plan.md 3절 채팅.
// 응답 모양은 대본 노드와 같다(japanese·reading·korean + 추천 답장).

import { GUIDE_REPLY, findTurn, nextNodeId, type ChatLine } from '@/data/chat'

export type ChatRequest = {
  characterId: string
  nodeId: string
  text: string
}

export type ChatResponse = {
  source: 'script' | 'llm' | 'guide'
  reply: ChatLine
  // 자유 입력 뒤에도 대본 위치는 유지한다(plan.md 3절). 대본 일치일 때만 다음 노드로 간다.
  nextNodeId: string
}

export interface ChatResponder {
  respond(request: ChatRequest): Promise<ChatResponse>
}

// TODO(5-5): Vite 서버 미들웨어 /api/chat 호출(키는 .env, 브라우저 노출 금지), JSON {japanese, reading, korean, suggestions}.
// 지금은 LLM 없이 항상 실패로 보고 D11 유도 문장을 쓴다.
async function askLlm(request: ChatRequest): Promise<ChatLine | null> {
  void request
  return null
}

function normalize(text: string): string {
  return text.replace(/\s+/g, '').replace(/[。！？!?.,、]/g, '')
}

// 현재 노드에서 사용자가 말할 차례인 추천 답장. 대본 끝이면 없음.
export function suggestionsAt(nodeId: string): ChatLine[] {
  const found = findTurn(nodeId)
  if (found === undefined) {
    return []
  }
  const turn = found.scenario.turns[found.index]
  if (turn === undefined) {
    return []
  }
  return [turn.expectedUser]
}

function matchScript(request: ChatRequest): ChatResponse | null {
  const found = findTurn(request.nodeId)
  if (found === undefined) {
    return null
  }
  const turn = found.scenario.turns[found.index]
  if (turn === undefined) {
    return null
  }
  const input = normalize(request.text)
  const expectedJa = normalize(turn.expectedUser.japanese)
  const expectedKo = normalize(turn.expectedUser.korean)
  if (input !== expectedJa && input !== expectedKo) {
    return null
  }
  return { source: 'script', reply: turn.reply, nextNodeId: nextNodeId(request.nodeId) }
}

async function respond(request: ChatRequest): Promise<ChatResponse> {
  const scripted = matchScript(request)
  if (scripted !== null) {
    return scripted
  }
  const generated = await askLlm(request)
  if (generated !== null) {
    return { source: 'llm', reply: generated, nextNodeId: request.nodeId }
  }
  return { source: 'guide', reply: GUIDE_REPLY, nextNodeId: request.nodeId }
}

export const chatResponder: ChatResponder = { respond }
