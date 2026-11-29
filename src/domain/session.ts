// 학습 시작(토큰·전체 영상 이용권 소비)과 완료(최초 보상). 차감·지급은 이 두 함수에서만 한다.
// 기준: 명세 06.1 요금제, 06.2 학습 시작 트랜잭션, 05.1 콘텐츠 보상, architecture-decisions B4·B5.
// 명세와 다른 곳: 세션 상태는 started → completed 둘뿐(B4). 재생 실패 반환(E04·D03)은 제외(B5).

import { grantAffinity, type GrantResult } from './affinity'
import { advanceMissions, type MissionReward } from './mission'
import { recordActivityDay } from './streak'
import { requireUser, type ContentType, type LearningSession, type RootState, type Wallet } from './state'

export type StartInput = {
  contentType: ContentType
  contentId: string
}

export type StartResult =
  | { kind: 'started'; sessionId: string }
  | { kind: 'resumed'; sessionId: string }
  | { kind: 'insufficientTokens'; owned: number; required: 1 }
  | { kind: 'fullLimit' }

// missions = 이 완료로 새로 달성한 데일리 미션 보상(05.3 자동 지급).
export type CompleteResult = { kind: 'completed'; grant: GrantResult; missions: MissionReward[] } | { kind: 'notFound' }

export const CONTENT_REWARD: Record<ContentType, number> = {
  FULL: 50,
  CLIP: 10,
  SCRIPT: 10,
}

export function ownedTokens(wallet: Wallet): number {
  return wallet.dailyTokens + wallet.monthlyTokens
}

// 무료분부터 쓰고 월 추가분을 쓴다(06.1). 부족하면 null.
function spendToken(wallet: Wallet): Wallet | null {
  if (wallet.dailyTokens > 0) {
    return { ...wallet, dailyTokens: wallet.dailyTokens - 1 }
  }
  if (wallet.monthlyTokens > 0) {
    return { ...wallet, monthlyTokens: wallet.monthlyTokens - 1 }
  }
  return null
}

// 전체 영상 이용 상태(03-2 '전체 보기' 문구와 시작 검사가 같이 쓴다).
// FREE 최초 체험 1회 · SUPER 하루 1회 · PREMIUM 무제한(06.1).
export type FullAccess =
  | { kind: 'freeTrial' }
  | { kind: 'freeTrialUsed' }
  | { kind: 'superDaily' }
  | { kind: 'superDailyUsed' }
  | { kind: 'unlimited' }

export function fullAccessOf(state: RootState): FullAccess {
  const plan = requireUser(state).planId
  if (plan === 'PREMIUM') {
    return { kind: 'unlimited' }
  }
  if (plan === 'SUPER') {
    if (state.wallet.fullUsedToday >= 1) {
      return { kind: 'superDailyUsed' }
    }
    return { kind: 'superDaily' }
  }
  if (state.wallet.freeTrialUsed) {
    return { kind: 'freeTrialUsed' }
  }
  return { kind: 'freeTrial' }
}

// 전체 영상 이용권 1회 소비. 불가면 null.
function spendFullQuota(state: RootState): Wallet | null {
  const access = fullAccessOf(state)
  if (access.kind === 'freeTrialUsed' || access.kind === 'superDailyUsed') {
    return null
  }
  const wallet = { ...state.wallet, fullUsedToday: state.wallet.fullUsedToday + 1 }
  if (access.kind === 'freeTrial') {
    return { ...wallet, freeTrialUsed: true }
  }
  return wallet
}

// 선택 캐릭터로 시작했지만 완료하지 않은 같은 콘텐츠 세션(이어하기 대상, D03·E05).
export function unfinishedSession(state: RootState, input: StartInput): LearningSession | undefined {
  const user = requireUser(state)
  return state.sessions.find((session) => {
    return (
      session.status === 'started' &&
      session.characterId === user.selectedCharacterId &&
      session.contentType === input.contentType &&
      session.contentId === input.contentId
    )
  })
}

// 세션 상태 전이:
// | 지금 상태            | 사건       | 다음 상태                          |
// | 없음                 | 시작 확인  | started (토큰·이용권 1회 소비)     |
// | started(같은 콘텐츠) | 시작 확인  | started 그대로 (이어하기, 소비 없음) |
// | 없음                 | 소비 불가  | 없음 (insufficientTokens·fullLimit) |
export function startSession(
  state: RootState,
  input: StartInput,
  nowMs: number,
  newSessionId: string,
): { state: RootState; result: StartResult } {
  const user = requireUser(state)
  const unfinished = unfinishedSession(state, input)
  if (unfinished !== undefined) {
    return { state, result: { kind: 'resumed', sessionId: unfinished.id } }
  }

  let wallet: Wallet | null
  if (input.contentType === 'FULL') {
    wallet = spendFullQuota(state)
    if (wallet === null) {
      return { state, result: { kind: 'fullLimit' } }
    }
  } else {
    wallet = spendToken(state.wallet)
    if (wallet === null) {
      return { state, result: { kind: 'insufficientTokens', owned: ownedTokens(state.wallet), required: 1 } }
    }
  }

  const session = {
    id: newSessionId,
    characterId: user.selectedCharacterId,
    contentType: input.contentType,
    contentId: input.contentId,
    status: 'started' as const,
    startedAt: new Date(nowMs).toISOString(),
  }
  return {
    state: { ...state, wallet, sessions: [...state.sessions, session] },
    result: { kind: 'started', sessionId: newSessionId },
  }
}

// 콘텐츠 기본 보상의 원장 키(05.1 characterId + contentId + 유형). 준비 상태의 학습 이력도 이 키를 쓴다.
export function contentRewardKey(contentType: ContentType, characterId: string, contentId: string): string {
  return `content:${contentType}:${characterId}:${contentId}`
}

// 세션 상태 전이:
// | 지금 상태 | 사건 | 다음 상태                                        |
// | started   | 완료 | completed (최초 보상, 미션 진행·지급, 학습일 기록) |
// | completed | 완료 | completed 그대로 (보상 키 중복 → 0°, 미션 진행 없음) |
// 보상 키 = 캐릭터 + 콘텐츠 + 유형(05.1, D04). 기본 보상·미션 보상 모두 세션 시작 때 고정한 캐릭터에 귀속(D06·D10).
// 기본 보상·미션·레벨업·학습일을 한 번에 계산한다(명세 09.3 completeLesson 한 커밋).
export function completeSession(
  state: RootState,
  sessionId: string,
  nowMs: number,
): { state: RootState; result: CompleteResult } {
  const session = state.sessions.find((item) => item.id === sessionId)
  if (session === undefined) {
    return { state, result: { kind: 'notFound' } }
  }

  const sessions = state.sessions.map((item) => {
    if (item.id !== sessionId) {
      return item
    }
    return { ...item, status: 'completed' as const }
  })
  const granted = grantAffinity(
    { ...state, sessions },
    {
      key: contentRewardKey(session.contentType, session.characterId, session.contentId),
      kind: session.contentType,
      characterId: session.characterId,
      amount: CONTENT_REWARD[session.contentType],
    },
    nowMs,
  )
  let missionState = granted.state
  let missions: MissionReward[] = []
  if (session.status === 'started') {
    const advanced = advanceMissions(granted.state, session.contentType, session.characterId, nowMs)
    missionState = advanced.state
    missions = advanced.result
  }
  const next = recordActivityDay(missionState, nowMs)
  return { state: next, result: { kind: 'completed', grant: granted.result, missions } }
}

export function findSession(state: RootState, sessionId: string) {
  return state.sessions.find((session) => session.id === sessionId)
}

// 03-11 '학습 완료' 표시: 이 캐릭터로 완료한 세션이 있는지(E06 완료 이력 유지).
export function isContentCompleted(state: RootState, characterId: string, contentType: ContentType, contentId: string): boolean {
  return state.sessions.some((session) => {
    return (
      session.status === 'completed' &&
      session.characterId === characterId &&
      session.contentType === contentType &&
      session.contentId === contentId
    )
  })
}
