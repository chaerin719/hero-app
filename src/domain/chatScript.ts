// 분기형 채팅 대본: 캐릭터 대사 하나 + 사용자 선택지(추천 답장)들. 입력이 선택지와 맞으면 그 선택지의 다음 노드로 간다.
// 기준: 명세 09.1 ChatNode(id·characterId·japanese·reading·korean·options[{textJa,textKo,nextId}]), 06.3(분기형 대본·추천 답변 ID 연결),
// D11(분기 ID 매칭 우선). 명세와 다른 곳: 선택지에 읽기까지 둔다(사용자 말풍선 번역 보기에 쓰므로 ChatLine 그대로).

import type { ChatLine } from './chat'

export type ChatOption = {
  line: ChatLine
  nextId: string
}

export type ChatNode = {
  id: string
  characterId: string
  line: ChatLine
  options: ChatOption[]
}

// 띄어쓰기와 문장 부호 차이는 같은 말로 본다(추천 답장을 손으로 옮겨 쳐도 맞게).
export function normalizeChatText(text: string): string {
  return text.replace(/\s+/g, '').replace(/[。．.！!？?、，,…〜~「」（）()]/g, '')
}

// 일본어 또는 한국어 해석이 선택지와 같으면 그 선택지. 없으면 null(대본 밖 입력).
export function matchOption(node: ChatNode, text: string): ChatOption | null {
  const input = normalizeChatText(text)
  if (input.length === 0) {
    return null
  }
  for (const option of node.options) {
    const japanese = normalizeChatText(option.line.japanese)
    const korean = normalizeChatText(option.line.korean)
    if (input === japanese || input === korean) {
      return option
    }
  }
  return null
}
