// /api/chat 주고받는 모양 검사 시험.
// 기준: design/plan.md 8절 5-5b(대본 밖 입력만 LLM 1회, 실패·시간 초과·형식 오류 → D11, 서버가 안 열림 = 응답 실패), 명세 06.3·D11.
import { describe, expect, it } from 'vitest'
import { CHAT_HISTORY_MAX, parseChatApiRequest, parseChatApiResponse, parseLlmReply, recentChatHistory } from './chatApi'

const REPLY = { japanese: '元気だよ。キミは？', reading: 'げんきだよ。きみは？', korean: '잘 지내. 너는?' }

describe('recentChatHistory', () => {
  it('기록이 없으면 첫 인사만 캐릭터의 말로 넣는다', () => {
    expect(recentChatHistory('どうしたの？', [])).toEqual([{ role: 'character', japanese: 'どうしたの？' }])
  })

  it('마지막 몇 개만 남긴다', () => {
    const messages = Array.from({ length: 10 }, (_, index) => ({ role: 'user' as const, japanese: `m${index}` }))
    const history = recentChatHistory('どうしたの？', messages)
    expect(history).toHaveLength(CHAT_HISTORY_MAX)
    expect(history.at(-1)).toEqual({ role: 'user', japanese: 'm9' })
  })
})

describe('parseChatApiRequest', () => {
  it('맞는 본문은 앞뒤 공백을 지워 돌려준다', () => {
    const body = { characterId: 'gojo_satoru', text: ' 最近どう？ ', history: [{ role: 'character', japanese: 'どうしたの？' }] }
    expect(parseChatApiRequest(body)).toEqual({
      characterId: 'gojo_satoru',
      text: '最近どう？',
      history: [{ role: 'character', japanese: 'どうしたの？' }],
    })
  })

  it('빈 글·너무 긴 글·잘못된 기록은 거른다', () => {
    expect(parseChatApiRequest({ characterId: 'gojo_satoru', text: '  ', history: [] })).toBeNull()
    expect(parseChatApiRequest({ characterId: 'gojo_satoru', text: 'あ'.repeat(501), history: [] })).toBeNull()
    expect(parseChatApiRequest({ characterId: 'gojo_satoru', text: 'hi', history: [{ role: 'system', japanese: 'x' }] })).toBeNull()
    expect(parseChatApiRequest({ characterId: 'gojo_satoru', text: 'hi' })).toBeNull()
    expect(parseChatApiRequest(null)).toBeNull()
  })
})

describe('parseLlmReply', () => {
  it('세 칸이 다 있으면 답이다', () => {
    expect(parseLlmReply(JSON.stringify(REPLY))).toEqual(REPLY)
  })

  it('JSON이 아니거나 칸이 비거나 너무 길면 형식 오류(null → D11)', () => {
    expect(parseLlmReply('元気だよ')).toBeNull()
    expect(parseLlmReply(JSON.stringify({ ...REPLY, reading: '' }))).toBeNull()
    expect(parseLlmReply(JSON.stringify({ japanese: REPLY.japanese, korean: REPLY.korean }))).toBeNull()
    expect(parseLlmReply(JSON.stringify({ ...REPLY, japanese: 'あ'.repeat(121) }))).toBeNull()
  })
})

describe('parseChatApiResponse', () => {
  it('답과 LLM 사용 불가(D11)를 구분한다', () => {
    expect(parseChatApiResponse({ kind: 'reply', reply: REPLY })).toEqual({ kind: 'reply', reply: REPLY })
    expect(parseChatApiResponse({ kind: 'unavailable', reason: 'noKey' })).toEqual({ kind: 'unavailable', reason: 'noKey' })
  })

  it('모르는 모양은 null(응답 실패)', () => {
    expect(parseChatApiResponse({ kind: 'unavailable', reason: 'other' })).toBeNull()
    expect(parseChatApiResponse({ kind: 'reply', reply: { japanese: 'x' } })).toBeNull()
    expect(parseChatApiResponse('<!doctype html>')).toBeNull()
  })
})
