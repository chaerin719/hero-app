// 데일리 미션: 오늘 목록 만들기, 완료 이벤트로 진행도 올리기, 달성 즉시 +30° 자동 지급.
// 기준: 명세 05.3(자정 생성·같은 날 유지·자동 지급·상한), 05.1(유일 키 userId + KST date + missionId), D06·D10, QA Q05·Q14·Q15.
// 명세와 다른 곳: 랜덤 2개는 발표용 고정(architecture-decisions D5) — Figma 02-2와 같은 '클립 1개 · 명대사 2개'.
// 그래서 랜덤 풀과 이용 조건 제외(D10 전체 영상·채팅)는 두지 않는다.

import { grantAffinity } from './affinity'
import { requireUser, type DailyMissions, type MissionEvent, type MissionId, type RootState } from './state'
import { kstDateKey } from './time'

export const MISSION_REWARD = 30

export type MissionReward = {
  missionId: MissionId
  amount: number
}

// 순서 = 02-2 표시 순서. 오늘의 복습은 고정 미션이라 항상 마지막.
const FIXED_MISSIONS: { id: MissionId; event: MissionEvent; target: number }[] = [
  { id: 'clip_1', event: 'CLIP', target: 1 },
  { id: 'script_2', event: 'SCRIPT', target: 2 },
  { id: 'review', event: 'REVIEW', target: 1 },
]

export function createDailyMissions(dateKey: string): DailyMissions {
  const items = FIXED_MISSIONS.map((mission) => {
    return { ...mission, progress: 0 }
  })
  return { dateKey, items }
}

// 미션 목록 상태 전이:
// | 지금 상태          | 사건   | 다음 상태                 |
// | 없음 · 다른 날 목록 | 동기화 | 오늘 새 목록(진행도 0)    |
// | 오늘 목록          | 동기화 | 그대로(같은 객체)         |
export function ensureTodayMissions(state: RootState, dateKey: string): RootState {
  if (state.missions !== null && state.missions.dateKey === dateKey) {
    return state
  }
  return { ...state, missions: createDailyMissions(dateKey) }
}

export function missionRewardKey(userId: string, dateKey: string, missionId: MissionId): string {
  return `mission:${userId}:${dateKey}:${missionId}`
}

export function isMissionAchieved(mission: { progress: number; target: number }): boolean {
  return mission.progress >= mission.target
}

// 미션 하나의 상태 전이(완료 이벤트가 이 미션의 event와 같을 때만):
// | 지금 상태 | 사건      | 다음 상태                                       |
// | 진행 중   | 완료 1회  | 진행도 +1, 목표에 닿으면 달성 + 30° 지급(유일 키) |
// | 달성      | 완료 1회  | 그대로(상한, 지급 없음)                          |
// 보상은 이벤트의 캐릭터에 귀속(D10). 같은 이벤트를 두 번 넣지 않는 책임은 호출하는 쪽(세션은 started → completed 때 한 번).
export function advanceMissions(
  state: RootState,
  event: MissionEvent,
  characterId: string,
  nowMs: number,
): { state: RootState; result: MissionReward[] } {
  const dateKey = kstDateKey(nowMs)
  const today = ensureTodayMissions(state, dateKey)
  const missions = today.missions
  if (missions === null) {
    throw new Error('오늘 미션 목록이 없다')
  }

  const newlyAchieved: MissionId[] = []
  const items = missions.items.map((mission) => {
    if (mission.event !== event || isMissionAchieved(mission)) {
      return mission
    }
    const advanced = { ...mission, progress: mission.progress + 1 }
    if (isMissionAchieved(advanced)) {
      newlyAchieved.push(mission.id)
    }
    return advanced
  })

  let next: RootState = { ...today, missions: { ...missions, items } }
  const rewards: MissionReward[] = []
  const userId = requireUser(next).id
  for (const missionId of newlyAchieved) {
    const granted = grantAffinity(
      next,
      { key: missionRewardKey(userId, dateKey, missionId), kind: 'MISSION', characterId, amount: MISSION_REWARD },
      nowMs,
    )
    next = granted.state
    if (granted.result.amount > 0) {
      rewards.push({ missionId, amount: granted.result.amount })
    }
  }
  return { state: next, result: rewards }
}
