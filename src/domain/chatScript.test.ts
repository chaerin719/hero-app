// 분기형 대본 일치 시험. 기준: 명세 06.3(입력/추천 선택에 대응하는 노드), D11(분기 ID 매칭 우선, 미일치는 유도 응답).
import { describe, expect, it } from 'vitest'
import { matchOption, type ChatNode } from './chatScript'

const NODE: ChatNode = {
  id: 'start',
  characterId: 'gojo_satoru',
  line: { japanese: 'どうしたの？', reading: 'どうしたの？', korean: '왜?' },
  options: [
    { line: { japanese: 'はじめまして！よろしくね。', reading: 'はじめまして！よろしくね。', korean: '처음 뵙겠습니다! 잘 부탁해.' }, nextId: 'a1' },
    { line: { japanese: '悟、ちょっと聞いて。', reading: 'さとる、ちょっときいて。', korean: '사토루, 좀 들어 봐.' }, nextId: 'b1' },
  ],
}

describe('matchOption', () => {
  it('선택지 일본어와 같으면 그 분기', () => {
    expect(matchOption(NODE, '悟、ちょっと聞いて。')?.nextId).toBe('b1')
  })

  it('띄어쓰기·문장 부호가 달라도 같은 말이면 일치', () => {
    expect(matchOption(NODE, 'はじめまして よろしくね')?.nextId).toBe('a1')
  })

  it('한국어 해석으로 입력해도 일치', () => {
    expect(matchOption(NODE, '처음 뵙겠습니다 잘 부탁해')?.nextId).toBe('a1')
  })

  it('대본 밖 입력과 부호만 있는 입력은 일치 없음', () => {
    expect(matchOption(NODE, '最近どう？')).toBeNull()
    expect(matchOption(NODE, '？！')).toBeNull()
  })
})
