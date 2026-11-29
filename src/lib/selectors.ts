// 화면이 쓰는 파생 값 묶음. 계산은 domain 함수가 하고, 여기서는 저장 상태에서 꺼내 조합만 한다.
// 기준: architecture-decisions B11(파생 값은 저장하지 않음), D4(더미 참가자), 명세 05.1·05.3·07.1.

import { DUMMY_PARTICIPANTS } from '@/data/ranking'
import { dailyAffinity, totalAffinity, weeklyAffinity } from '@/domain/affinity'
import { backgroundOf, levelProgress, type BackgroundId, type LevelProgress } from '@/domain/level'
import { createDailyMissions } from '@/domain/mission'
import { characterTotals, contributionRanking, myRankIn, rankCharacters, type CharacterRank } from '@/domain/ranking'
import { reviewTargetCount } from '@/domain/review'
import type { DailyMissions, RootState } from '@/domain/state'
import { streakDays as countStreak } from '@/domain/streak'
import { kstDateKey, kstWeekKey } from '@/domain/time'

export type CharacterStatus = {
  characterId: string
  affinity: number
  progress: LevelProgress
  background: BackgroundId
  today: number
  thisWeek: number
}

export function characterStatus(state: RootState, characterId: string, nowMs: number): CharacterStatus {
  const affinity = totalAffinity(state.ledger, characterId)
  const progress = levelProgress(affinity)
  return {
    characterId,
    affinity,
    progress,
    background: backgroundOf(progress.level),
    today: dailyAffinity(state.ledger, characterId, kstDateKey(nowMs)),
    thisWeek: weeklyAffinity(state.ledger, characterId, kstWeekKey(nowMs)),
  }
}

// 연속 학습일(05.3·D10). 홈 HUD와 04-6이 같은 값.
export function streakDays(state: RootState, nowMs: number): number {
  return countStreak(state.activityDays, nowMs)
}

// 02-2에 보일 오늘 미션. 저장된 목록이 아직 어제 것이면(자정 직후 동기화 전) 오늘 새 목록을 보인다.
export function todayMissions(state: RootState, nowMs: number): DailyMissions {
  const dateKey = kstDateKey(nowMs)
  if (state.missions !== null && state.missions.dateKey === dateKey) {
    return state.missions
  }
  return createDailyMissions(dateKey)
}

// 오늘의 복습 대상 수(D05). 02-2 '오늘의 복습 N개'·04-1·04-2가 같은 값 — 고정 뒤엔 고정한 수.
export function todayReviewCount(state: RootState, nowMs: number): number {
  return reviewTargetCount(state, nowMs)
}

// 05-1 이번 주 캐릭터 순위(더미 + 내 점수).
export function weeklyCharacterRanking(state: RootState, nowMs: number): CharacterRank[] {
  return rankCharacters(characterTotals(state, kstWeekKey(nowMs), nowMs, DUMMY_PARTICIPANTS))
}

export type MyContribution = {
  score: number
  rank: number
  participantCount: number
  // 상위 비율(1~100). 05-1 '상위 12%'.
  topPercent: number
}

// 05-1·05-2 이번 주 내 개인 기여도(선택 캐릭터 그룹 안 순위, D12).
export function myContribution(state: RootState, characterId: string, nowMs: number): MyContribution {
  const entries = contributionRanking(state, characterId, kstWeekKey(nowMs), nowMs, DUMMY_PARTICIPANTS)
  const rank = myRankIn(entries) ?? entries.length
  const mine = entries.find((entry) => entry.isMe)
  return {
    score: mine?.score ?? 0,
    rank,
    participantCount: entries.length,
    topPercent: Math.max(1, Math.ceil((rank / Math.max(1, entries.length)) * 100)),
  }
}
