// 채팅 대본: seed의 선형 대화 3종을 분기형 노드(명세 09.1 ChatNode)로 묶는다.
// 기준: 명세 06.3(분기형 대본·추천 답변 ID 연결), 09.1 ChatNode, D11(미일치 입력 유도 문장), Figma 06-2(9:2860 첫 인사)·06-4(9:2966 추천 답장 3개).
// 구조: 첫 인사 노드의 선택지 3개 = 대본 3종의 첫 사용자 대사 → 각 대본은 '사용자 한 줄 → 캐릭터 응답 노드'로 이어지고,
// 대본 끝 노드의 선택지는 아직 하지 않은 다른 대본의 첫 대사(대화가 끊기지 않게).
// seed와 다른 곳: 응답이 없는 마지막 사용자 대사(첫 만남 22, 일상 15 — 일상은 읽기·해석도 없음)는 뺐다.
// TODO(고객 요청 콘텐츠 5): 고객 채팅 분기 엑셀(1-3-3-9-9-27-27)로 교체.

import seed from '@/data/seed/hero_content_seed_v1.json'
import type { ChatLine } from '@/domain/chat'
import type { ChatNode, ChatOption } from '@/domain/chatScript'

// 첫 인사(Figma 06-2 첫 말풍선, 해석은 06-3). 대화 기록 맨 앞에 늘 보이는 캐릭터 대사다.
// TODO(고객 요청 콘텐츠 5): 캐릭터별 첫 인사 확정. 지금은 고죠 대본만 있다.
const GREETING: ChatLine = {
  japanese: 'どうしたの、僕に会いたかった？',
  reading: 'どうしたの、ぼくにあいたかった？',
  korean: '왜, 나 보고 싶었어?',
}

// D11 유도 문장: 대본에 없는 입력이고 LLM도 실패했을 때의 정상 응답.
// TODO(고객 요청 콘텐츠 5): 대체 응답 문구 확정.
export const GUIDE_REPLY: ChatLine = {
  japanese: 'ごめん、もう一回言ってくれる？おすすめの返事から選んでもいいよ。',
  reading: 'ごめん、もういっかいいってくれる？おすすめのへんじからえらんでもいいよ。',
  korean: '미안, 한 번 더 말해 줄래? 추천 답장에서 골라도 돼.',
}

type SeedScenario = (typeof seed.chatScenarios)[number]
type SeedMessage = SeedScenario['messages'][number]

type Turn = {
  user: ChatLine
  reply: ChatLine
}

function toLine(message: SeedMessage): ChatLine {
  return { japanese: message.japanese ?? '', reading: message.reading ?? message.japanese ?? '', korean: message.korean ?? '' }
}

function joinLines(lines: ChatLine[]): ChatLine {
  return {
    japanese: lines.map((line) => line.japanese).join('\n'),
    reading: lines.map((line) => line.reading).join('\n'),
    korean: lines.map((line) => line.korean).join('\n'),
  }
}

// 사용자 메시지마다 턴 하나를 열고, 뒤따르는 캐릭터 메시지를 그 턴의 응답으로 묶는다. 응답 없는 턴은 버린다.
function toTurns(messages: SeedMessage[]): Turn[] {
  const turns: Turn[] = []
  let user: ChatLine | null = null
  let replies: ChatLine[] = []
  for (const message of messages) {
    if (message.speaker === 'user') {
      if (user !== null && replies.length > 0) {
        turns.push({ user, reply: joinLines(replies) })
      }
      user = toLine(message)
      replies = []
    } else {
      replies.push(toLine(message))
    }
  }
  if (user !== null && replies.length > 0) {
    turns.push({ user, reply: joinLines(replies) })
  }
  return turns
}

function startNodeId(characterId: string): string {
  return `${characterId}:start`
}

function replyNodeId(scenarioId: string, index: number): string {
  return `${scenarioId}:${index}`
}

type Scenario = {
  id: string
  characterId: string
  turns: Turn[]
}

// 대본의 첫 사용자 대사 = 그 대본으로 들어가는 선택지.
function entryOption(scenario: Scenario): ChatOption {
  const first = scenario.turns[0]
  if (first === undefined) {
    throw new Error(`대본 ${scenario.id}에 턴이 없다`)
  }
  return { line: first.user, nextId: replyNodeId(scenario.id, 0) }
}

function buildNodes(scenarios: Scenario[]): ChatNode[] {
  const nodes: ChatNode[] = []
  const characterIds = [...new Set(scenarios.map((scenario) => scenario.characterId))]
  for (const characterId of characterIds) {
    const own = scenarios.filter((scenario) => scenario.characterId === characterId)
    nodes.push({ id: startNodeId(characterId), characterId, line: GREETING, options: own.map(entryOption) })
    for (const scenario of own) {
      const others = own.filter((other) => other.id !== scenario.id).map(entryOption)
      scenario.turns.forEach(function addReplyNode(turn, index) {
        const next = scenario.turns[index + 1]
        const options = next === undefined ? others : [{ line: next.user, nextId: replyNodeId(scenario.id, index + 1) }]
        nodes.push({ id: replyNodeId(scenario.id, index), characterId, line: turn.reply, options })
      })
    }
  }
  return nodes
}

function toScenario(raw: SeedScenario): Scenario {
  return { id: raw.id, characterId: raw.characterId, turns: toTurns(raw.messages) }
}

const CHAT_NODES: ChatNode[] = buildNodes(seed.chatScenarios.map(toScenario).filter((scenario) => scenario.turns.length > 0))

// 첫 인사 노드. 대화 기록 맨 앞 말풍선이고, 저장된 위치가 없을 때의 출발점이다. 대본이 없는 캐릭터는 선택지 없는 노드.
export function startNodeOf(characterId: string): ChatNode {
  const start = CHAT_NODES.find((node) => node.id === startNodeId(characterId))
  if (start !== undefined) {
    return start
  }
  return { id: startNodeId(characterId), characterId, line: GREETING, options: [] }
}

// 저장된 위치의 노드. 없거나 대본이 바뀌어 사라졌으면 첫 인사 노드.
export function chatNodeAt(characterId: string, nodeId: string | undefined): ChatNode {
  const saved = CHAT_NODES.find((node) => node.id === nodeId && node.characterId === characterId)
  if (saved !== undefined) {
    return saved
  }
  return startNodeOf(characterId)
}
