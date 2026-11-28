// Vite 서버 미들웨어 POST /api/chat: 대본 밖 채팅 입력 하나에 캐릭터 말투 응답 하나를 LLM(Gemini)으로 만든다.
// 기준: design/plan.md 8절 5-5b-1·5-5b-2, architecture-decisions E1·E2(키는 .env, 브라우저에 키 없음), 명세 06.3·D11.
// dev·preview 둘 다 붙인다(발표 당일은 build → preview). 주고받는 모양과 검사는 src/domain/chatApi.ts.
// 제공자·모델: Google Gemini Interactions API, gemini-3.5-flash-lite(안정판 중 가장 빠른 등급, 생각 단계 'minimal').
// LLM 쪽 문제는 모두 200 + { kind: 'unavailable' }로 돌려 화면이 D11 유도 문장을 쓰게 한다. 400은 본문이 잘못된 요청뿐이다.

import type { IncomingMessage, ServerResponse } from 'node:http'
import { loadEnv, type Plugin } from 'vite'
import { CHAT_PERSONAS, type ChatPersona } from '../src/data/chatPersonas.ts'
import {
  parseChatApiRequest,
  parseLlmReply,
  type ChatApiRequest,
  type ChatApiResponse,
  type ChatApiUnavailableReason,
} from '../src/domain/chatApi.ts'

const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/interactions'
const GEMINI_API_REVISION = '2026-05-20'
const GEMINI_MODEL = 'gemini-3.5-flash-lite'

// 발표 중 기다릴 수 있는 한계. 넘으면 D11. 브라우저 쪽 시간 초과(lib/chatResponder)는 이보다 길다.
const LLM_TIMEOUT_MS = 8000

const BODY_MAX_BYTES = 16 * 1024

const REPLY_SCHEMA = {
  type: 'object',
  properties: {
    japanese: { type: 'string', description: 'キャラクターの返事（日本語、1〜2文）' },
    reading: { type: 'string', description: 'japanese の読み。漢字とカタカナをすべてひらがなにし、記号はそのまま' },
    korean: { type: 'string', description: 'japanese の自然な韓国語訳（キャラクターの口調に合わせた반말）' },
  },
  required: ['japanese', 'reading', 'korean'],
}

// 본문이 잘못된 요청(400 → 화면의 응답 실패).
class BadRequest extends Error {}

// LLM 쪽 문제(200 + unavailable → 화면의 D11 유도 문장).
class Unavailable extends Error {
  readonly reason: ChatApiUnavailableReason
  constructor(reason: ChatApiUnavailableReason, detail: string) {
    super(detail)
    this.reason = reason
  }
}

// 1. 요청 본문 읽기(크기 상한).
async function readBody(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    size += buffer.length
    if (size > BODY_MAX_BYTES) {
      throw new BadRequest('body too large')
    }
    chunks.push(buffer)
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch {
    throw new BadRequest('invalid json')
  }
}

// 2. 프롬프트 만들기: 시스템 지시 = 캐릭터 말투 + 출력 규칙, 입력 = 최근 대화 + 새 메시지.
function systemInstruction(persona: ChatPersona): string {
  return [
    `あなたは${persona.nameJa}として、日本語を勉強している韓国人の学習者とチャットしている。`,
    persona.description,
    'ルール:',
    '- キャラクターの口調を崩さず、日本語で1〜2文の短い返事をする（60文字以内）。',
    '- 学習者が読めるよう、やさしい日本語（JLPT N4〜N3程度）を使う。',
    '- 学習者が韓国語や崩れた日本語で書いても、意味を汲んで日本語で返す。',
    '- 暴力的・性的・差別的な話題や個人情報には乗らず、キャラクターらしく話をそらす。',
    '- 出力は指定されたJSONだけ。',
  ].join('\n')
}

function inputText(persona: ChatPersona, request: ChatApiRequest): string {
  const lines = request.history.map((item) => {
    const speaker = item.role === 'user' ? '学習者' : persona.nameJa
    return `${speaker}: ${item.japanese}`
  })
  return ['これまでの会話:', ...lines, '', `学習者の新しいメッセージ: ${request.text}`].join('\n')
}

// 3. Gemini 호출(시간 초과 포함) → 답 글 한 덩어리. 실패 이유는 Unavailable로 던진다.

function outputTextOf(body: unknown): string | null {
  if (typeof body !== 'object' || body === null || !('steps' in body) || !Array.isArray(body.steps)) {
    return null
  }
  const texts: string[] = []
  for (const step of body.steps) {
    if (step?.type !== 'model_output' || !Array.isArray(step.content)) {
      continue
    }
    for (const part of step.content) {
      if (part?.type === 'text' && typeof part.text === 'string') {
        texts.push(part.text)
      }
    }
  }
  if (texts.length === 0) {
    return null
  }
  return texts.join('')
}

async function askGemini(apiKey: string, persona: ChatPersona, request: ChatApiRequest): Promise<string> {
  let response: Response
  try {
    response = await fetch(GEMINI_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
        'Api-Revision': GEMINI_API_REVISION,
      },
      body: JSON.stringify({
        model: GEMINI_MODEL,
        store: false,
        system_instruction: systemInstruction(persona),
        input: inputText(persona, request),
        generation_config: { thinking_level: 'minimal' },
        response_format: { type: 'text', mime_type: 'application/json', schema: REPLY_SCHEMA },
      }),
      signal: AbortSignal.timeout(LLM_TIMEOUT_MS),
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'TimeoutError') {
      throw new Unavailable('timeout', `no response in ${LLM_TIMEOUT_MS}ms`)
    }
    throw new Unavailable('upstream', String(error))
  }
  if (!response.ok) {
    const detail = await response.text()
    throw new Unavailable('upstream', `HTTP ${response.status} ${detail.slice(0, 300)}`)
  }
  const text = outputTextOf(await response.json())
  if (text === null) {
    throw new Unavailable('format', 'no model_output text')
  }
  return text
}

// 4. 요청 하나 처리: 본문 검사 → 키·캐릭터 확인 → LLM → 답 형식 검사 → 응답.
async function respond(apiKey: string, req: IncomingMessage): Promise<ChatApiResponse> {
  const request = parseChatApiRequest(await readBody(req))
  if (request === null) {
    throw new BadRequest('invalid request')
  }
  const persona = CHAT_PERSONAS[request.characterId]
  if (persona === undefined) {
    throw new BadRequest(`unknown character ${request.characterId}`)
  }
  if (apiKey.length === 0) {
    throw new Unavailable('noKey', 'GEMINI_API_KEY is not set in .env')
  }
  const raw = await askGemini(apiKey, persona, request)
  const reply = parseLlmReply(raw)
  if (reply === null) {
    throw new Unavailable('format', `invalid reply ${raw.slice(0, 300)}`)
  }
  return { kind: 'reply', reply }
}

function sendJson(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(body))
}

async function handle(apiKey: string, req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'method not allowed' })
    return
  }
  try {
    sendJson(res, 200, await respond(apiKey, req))
  } catch (error) {
    if (error instanceof BadRequest) {
      sendJson(res, 400, { error: error.message })
      return
    }
    if (error instanceof Unavailable) {
      console.warn(`[api/chat] ${error.reason}: ${error.message}`)
      sendJson(res, 200, { kind: 'unavailable', reason: error.reason })
      return
    }
    console.error('[api/chat]', error)
    sendJson(res, 500, { error: 'internal error' })
  }
}

// 5. Vite 플러그인: .env의 GEMINI_API_KEY(VITE_ 접두사 없음 → 브라우저 번들에 안 들어감)를 읽어 dev·preview 서버에 붙인다.
export function chatApiPlugin(): Plugin {
  let apiKey = ''
  function middleware(req: IncomingMessage, res: ServerResponse) {
    void handle(apiKey, req, res)
  }
  return {
    name: 'hero-chat-api',
    configResolved(config) {
      apiKey = loadEnv(config.mode, config.envDir, '').GEMINI_API_KEY ?? ''
    },
    configureServer(server) {
      server.middlewares.use('/api/chat', middleware)
    },
    configurePreviewServer(server) {
      server.middlewares.use('/api/chat', middleware)
    },
  }
}
