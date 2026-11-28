// 발표 준비 상태 A~D. 링크 없는 준비 경로 /__prepare/:id 가 발표 전 Chrome 프로필마다 1회 적용한다.
// 기준: design/plan.md 3절(A 790° · B 3,790° · C 71,790° · D 일요일 23:58), architecture-decisions D1~D3.
// 데모 장치를 화면에 두지 않기 위해 상태를 코드로 만든다(D1). 앱 안 어디에도 이 경로로 가는 링크가 없다.
// TODO(5-7·5-8): 준비 상태의 학습 이력·저장함·랭킹 기여를 실제 사용자처럼 채운다.

import { grantAffinity } from '@/domain/affinity'
import { createInitialState, type RootState } from '@/domain/state'
import { kstSundayAtMs } from '@/domain/time'

export type PreparedId = 'A' | 'B' | 'C' | 'D'

const PREPARED_AFFINITY: Record<PreparedId, number> = {
  A: 790,
  B: 3790,
  C: 71790,
  D: 1200,
}

export function isPreparedId(value: string): value is PreparedId {
  return value === 'A' || value === 'B' || value === 'C' || value === 'D'
}

function onboarded(realNowMs: number): RootState {
  return {
    ...createInitialState(),
    user: {
      id: `user-${realNowMs}`,
      nickname: '영웅',
      selectedAnimeId: 'jujutsu_kaisen',
      selectedCharacterId: 'gojo_satoru',
      planId: 'FREE',
    },
  }
}

export function preparedState(id: PreparedId, realNowMs: number): RootState {
  const base = onboarded(realNowMs)
  const granted = grantAffinity(
    base,
    { key: `prepared:${id}`, kind: 'PREPARED', characterId: 'gojo_satoru', amount: PREPARED_AFFINITY[id] },
    realNowMs,
  ).state
  const state: RootState = { ...granted, levelUp: { kind: 'none' } }
  if (id !== 'D') {
    return state
  }
  // D: 이번 주 일요일 23:58:00 KST에서 멈추고, 첫 사용자 입력부터 흐른다(D3).
  return { ...state, clock: { kind: 'frozen', atMs: kstSundayAtMs(realNowMs, 23, 58) } }
}
