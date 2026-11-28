// 채팅 대본: seed의 선형 대화를 '사용자 한 줄 → 캐릭터 응답' 턴 목록으로 바꾼다.
// 기준: 명세 06.3(분기형 대본·추천 답장), 09.1 ChatNode, D11(미일치 입력 유도 문장).
// seed에는 분기 노드가 없어(branchNodes 0개) 지금은 한 줄짜리 분기다.
// TODO(5-5): 고객 채팅 분기 엑셀(plan.md 7절 콘텐츠 5)로 교체.

import seed from '@/data/seed/hero_content_seed_v1.json'

export type ChatLine = {
  japanese: string
  reading: string
  korean: string
}

export type ChatTurn = {
  nodeId: string
  expectedUser: ChatLine
  reply: ChatLine
}

export type ChatScenario = {
  id: string
  titleKo: string
  characterId: string
  turns: ChatTurn[]
}

// D11 유도 문장: 대본에 없는 입력이고 LLM도 실패했을 때의 정상 응답.
// TODO(고객 요청 콘텐츠 5): 대체 응답 문구 확정.
export const GUIDE_REPLY: ChatLine = {
  japanese: 'ごめん、もう一回言ってくれる？おすすめの返事から選んでもいいよ。',
  reading: 'ごめん、もういっかいいってくれる？おすすめのへんじからえらんでもいいよ。',
  korean: '미안, 한 번 더 말해 줄래? 추천 답장에서 골라도 돼.',
}

type SeedMessage = (typeof seed.chatScenarios)[number]['messages'][number]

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

// 사용자 메시지마다 턴 하나를 열고, 뒤따르는 캐릭터 메시지를 그 턴의 응답으로 묶는다.
function toTurns(scenarioId: string, messages: SeedMessage[]): ChatTurn[] {
  const turns: ChatTurn[] = []
  let userLine: ChatLine | null = null
  let replies: ChatLine[] = []
  for (const message of messages) {
    if (message.speaker === 'user') {
      if (userLine !== null && replies.length > 0) {
        turns.push({ nodeId: `${scenarioId}:${turns.length}`, expectedUser: userLine, reply: joinLines(replies) })
      }
      userLine = toLine(message)
      replies = []
    } else {
      replies.push(toLine(message))
    }
  }
  if (userLine !== null && replies.length > 0) {
    turns.push({ nodeId: `${scenarioId}:${turns.length}`, expectedUser: userLine, reply: joinLines(replies) })
  }
  return turns
}

export const CHAT_SCENARIOS: ChatScenario[] = seed.chatScenarios.map(toScenario)

function toScenario(raw: (typeof seed.chatScenarios)[number]): ChatScenario {
  return {
    id: raw.id,
    titleKo: raw.titleKo,
    characterId: raw.characterId,
    turns: toTurns(raw.id, raw.messages),
  }
}

export function scenarioOf(characterId: string): ChatScenario | undefined {
  return CHAT_SCENARIOS.find((scenario) => scenario.characterId === characterId)
}

export function firstNodeId(characterId: string): string {
  const scenario = scenarioOf(characterId)
  const first = scenario?.turns[0]
  if (first === undefined) {
    return 'end'
  }
  return first.nodeId
}

export function findTurn(nodeId: string): { scenario: ChatScenario; index: number } | undefined {
  for (const scenario of CHAT_SCENARIOS) {
    const index = scenario.turns.findIndex((turn) => turn.nodeId === nodeId)
    if (index >= 0) {
      return { scenario, index }
    }
  }
  return undefined
}

// 다음 턴의 노드 id. 대본 끝이면 'end'.
export function nextNodeId(nodeId: string): string {
  const found = findTurn(nodeId)
  if (found === undefined) {
    return nodeId
  }
  const next = found.scenario.turns[found.index + 1]
  if (next === undefined) {
    return 'end'
  }
  return next.nodeId
}
