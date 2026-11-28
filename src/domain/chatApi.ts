// 채팅 LLM 연동의 주고받는 모양(/api/chat)과 그 검사. 브라우저(lib/chatResponder)와 Vite 서버 미들웨어(server/chatApi) 둘 다 쓴다.
// 기준: design/plan.md 3절 채팅·8절 5-5b, architecture-decisions E1·E2, 명세 06.3·D11.
// 서버 쪽 Node에서도 불러오므로 이 파일은 아무것도 import하지 않는다(타입 ChatLine은 같은 모양을 여기서 다시 적지 않고 구조로 맞춘다).
// plan.md 3절과 다른 곳: LLM 응답에 suggestions(추천 답장)를 두지 않는다 — 자유 입력 뒤에도 대본 위치가 유지되므로
// 06-4 추천 답장은 지금 노드의 선택지를 그대로 보여 대본으로 돌아오게 한다.

export const CHAT_TEXT_MAX = 500

export const CHAT_HISTORY_MAX = 6

// LLM 답의 글자 수 상한. 넘으면 형식 오류로 본다(말풍선 290px에 두세 줄).
const REPLY_JAPANESE_MAX = 120
const REPLY_READING_MAX = 240
const REPLY_KOREAN_MAX = 200

export type ChatHistoryItem = {
  role: 'user' | 'character'
  japanese: string
}

export type ChatApiRequest = {
  characterId: string
  text: string
  history: ChatHistoryItem[]
}

export type ChatApiReply = {
  japanese: string
  reading: string
  korean: string
}

// LLM 쪽 문제(키 없음·시간 초과·제공자 오류·형식 오류)는 'unavailable' — 화면은 D11 유도 문장으로 정상 응답한다.
// /api/chat 자체가 열리지 않거나 이 모양이 아니면 화면의 '응답 실패'(무차감·재시도)다.
export type ChatApiUnavailableReason = 'noKey' | 'timeout' | 'upstream' | 'format'

export type ChatApiResponse = { kind: 'reply'; reply: ChatApiReply } | { kind: 'unavailable'; reason: ChatApiUnavailableReason }

const UNAVAILABLE_REASONS: ChatApiUnavailableReason[] = ['noKey', 'timeout', 'upstream', 'format']

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function boundedText(value: unknown, max: number): string | null {
  if (typeof value !== 'string') {
    return null
  }
  const trimmed = value.trim()
  if (trimmed.length === 0 || trimmed.length > max) {
    return null
  }
  return trimmed
}

// 대화 기록의 마지막 몇 개만 LLM 맥락으로 보낸다. 기록이 없으면 첫 인사를 캐릭터의 말로 넣는다.
export function recentChatHistory(
  greetingJapanese: string,
  messages: { role: 'user' | 'character'; japanese: string }[],
): ChatHistoryItem[] {
  const all: ChatHistoryItem[] = [{ role: 'character', japanese: greetingJapanese }]
  for (const message of messages) {
    all.push({ role: message.role, japanese: message.japanese })
  }
  return all.slice(-CHAT_HISTORY_MAX)
}

// 서버: 브라우저가 보낸 본문 검사. 맞지 않으면 null(400).
export function parseChatApiRequest(body: unknown): ChatApiRequest | null {
  if (!isRecord(body)) {
    return null
  }
  const characterId = boundedText(body.characterId, 64)
  const text = boundedText(body.text, CHAT_TEXT_MAX)
  if (characterId === null || text === null || !Array.isArray(body.history) || body.history.length > CHAT_HISTORY_MAX) {
    return null
  }
  const history: ChatHistoryItem[] = []
  for (const item of body.history) {
    if (!isRecord(item) || (item.role !== 'user' && item.role !== 'character')) {
      return null
    }
    const japanese = boundedText(item.japanese, CHAT_TEXT_MAX)
    if (japanese === null) {
      return null
    }
    history.push({ role: item.role, japanese })
  }
  return { characterId, text, history }
}

// 서버: LLM이 돌려준 JSON 글 검사. 세 칸이 다 있고 길이 상한 안이어야 한다. 아니면 null(형식 오류 → D11).
export function parseLlmReply(raw: string): ChatApiReply | null {
  let value: unknown
  try {
    value = JSON.parse(raw)
  } catch {
    return null
  }
  if (!isRecord(value)) {
    return null
  }
  const japanese = boundedText(value.japanese, REPLY_JAPANESE_MAX)
  const reading = boundedText(value.reading, REPLY_READING_MAX)
  const korean = boundedText(value.korean, REPLY_KOREAN_MAX)
  if (japanese === null || reading === null || korean === null) {
    return null
  }
  return { japanese, reading, korean }
}

// 브라우저: 서버 응답 검사. 맞지 않으면 null(응답 실패).
export function parseChatApiResponse(body: unknown): ChatApiResponse | null {
  if (!isRecord(body)) {
    return null
  }
  if (body.kind === 'unavailable') {
    const reason = UNAVAILABLE_REASONS.find((candidate) => candidate === body.reason)
    if (reason === undefined) {
      return null
    }
    return { kind: 'unavailable', reason }
  }
  if (body.kind === 'reply' && isRecord(body.reply)) {
    const reply = parseLlmReply(JSON.stringify(body.reply))
    if (reply === null) {
      return null
    }
    return { kind: 'reply', reply }
  }
  return null
}
