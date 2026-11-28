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

export type LearningTargetResult = { kind: 'changed' } | { kind: 'unchanged' }

// 학습 설정(07-3)에서 작품·캐릭터를 바꾼다(D06). 고를 수 있는 캐릭터인지는 화면이 콘텐츠 표로 거른다.
// 명세 D06은 "진행 중 요청 완료 또는 취소 후 변경"이지만 막지 않고 바꾼다:
// 진행 중인 것의 귀속 캐릭터가 이미 고정돼 있어(학습 세션·오늘의 복습·채팅 요청이 각자 characterId를 가짐) 바꿔도 보상이 옮겨 가지 않고,
// 미완료 학습 세션은 이어하기용으로 계속 남아 막으면 설정이 영영 잠긴다(E17 '저장 후 변경').
// 과거 진행(원장·세션·저장함)은 캐릭터별로 그대로 남는다(Q19).
export function changeLearningTarget(
  state: RootState,
  animeId: string,
  characterId: string,
): { state: RootState; result: LearningTargetResult } {
  const user = state.user
  if (user === null) {
    return { state, result: { kind: 'unchanged' } }
  }
  if (user.selectedAnimeId === animeId && user.selectedCharacterId === characterId) {
    return { state, result: { kind: 'unchanged' } }
  }
  const next = { ...user, selectedAnimeId: animeId, selectedCharacterId: characterId }
  return { state: { ...state, user: next }, result: { kind: 'changed' } }
}
