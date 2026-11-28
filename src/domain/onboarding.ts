// 온보딩 완료: 사용자와 선택 작품·캐릭터를 저장한다.
// 기준: 명세 03.1(01-4 닉네임), E01, D01(공백 제거 후 1~20자), QA Q01·Q02.

import type { RootState } from './state'

export const NICKNAME_MAX = 20

export type OnboardingInput = {
  userId: string
  animeId: string
  characterId: string
  nickname: string
}

export type OnboardingResult = { kind: 'done' } | { kind: 'invalidNickname' } | { kind: 'alreadyDone' }

export function normalizeNickname(raw: string): string | null {
  const trimmed = raw.trim()
  if (trimmed.length === 0 || trimmed.length > NICKNAME_MAX) {
    return null
  }
  return trimmed
}

// 이미 사용자가 있으면 다시 만들지 않는다(중복 생성 방지, 01-4).
export function completeOnboarding(
  state: RootState,
  input: OnboardingInput,
): { state: RootState; result: OnboardingResult } {
  if (state.user !== null) {
    return { state, result: { kind: 'alreadyDone' } }
  }
  const nickname = normalizeNickname(input.nickname)
  if (nickname === null) {
    return { state, result: { kind: 'invalidNickname' } }
  }
  const user = {
    id: input.userId,
    nickname,
    selectedAnimeId: input.animeId,
    selectedCharacterId: input.characterId,
    planId: 'FREE' as const,
  }
  return { state: { ...state, user }, result: { kind: 'done' } }
}

// 학습 설정(07-3)에서 캐릭터를 바꾼다. 과거 진행 데이터는 캐릭터별 원장에 그대로 남는다(Q19).
// TODO(5-6): D06 — 진행 중 세션·채팅 요청이 있으면 변경 차단.
export function selectCharacter(state: RootState, animeId: string, characterId: string): RootState {
  if (state.user === null) {
    return state
  }
  return { ...state, user: { ...state.user, selectedAnimeId: animeId, selectedCharacterId: characterId } }
}
