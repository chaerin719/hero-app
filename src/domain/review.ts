// 오늘의 복습 완료 보상: 하루 최초 완료 +30°, 고정 미션 '오늘의 복습' +30°(미션 지급은 domain/mission).
// 기준: 명세 03-4(04-6), 05.1(유일 키 userId + KST date), 05.3, QA Q14, D05.

import { grantAffinity, recordActivityDay } from './affinity'
import { advanceMissions } from './mission'
import { requireUser, type RootState } from './state'
import { kstDateKey } from './time'

export const REVIEW_MAX_ITEMS = 10

export type ReviewReward = { review: number; mission: number }

// TODO(5-4): ReviewRun 스냅샷(날짜 최초 진입 때 대상 고정, 진행 복원)과 '목록 전체 완료' 검사.
export function completeReview(state: RootState, nowMs: number): { state: RootState; result: ReviewReward } {
  const user = requireUser(state)
  const dateKey = kstDateKey(nowMs)
  const review = grantAffinity(
    state,
    { key: `review:${user.id}:${dateKey}`, kind: 'REVIEW', characterId: user.selectedCharacterId, amount: 30 },
    nowMs,
  )
  // 같은 날 재완료는 미션이 이미 달성이라 진행·지급이 없다.
  const mission = advanceMissions(review.state, 'REVIEW', user.selectedCharacterId, nowMs)
  let missionAmount = 0
  for (const reward of mission.result) {
    missionAmount += reward.amount
  }
  const next = recordActivityDay(mission.state, nowMs)
  return { state: next, result: { review: review.result.amount, mission: missionAmount } }
}
