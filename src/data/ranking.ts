// 랭킹 더미 참가자와 고정 주간 점수(실시간 서버 데이터가 아님).
// 기준: 명세 07.1(더미 참가자 고정 주차별 점수 + 로컬 사용자 실제 점수 분리 합산), architecture-decisions D4.
// TODO(5-8): 주차별 점수 표와 우승 명언·크레딧 확정(Figma 05-1·05-3·01-6과 맞춤).

export type DummyParticipant = {
  id: string
  nickname: string
  characterId: string
  weeklyScore: number
}

export const DUMMY_PARTICIPANTS: DummyParticipant[] = [
  { id: 'dummy_01', nickname: '주술고전학생', characterId: 'gojo_satoru', weeklyScore: 1240 },
  { id: 'dummy_02', nickname: '무량공처', characterId: 'gojo_satoru', weeklyScore: 980 },
  { id: 'dummy_03', nickname: '도쿄주술고', characterId: 'gojo_satoru', weeklyScore: 410 },
  { id: 'dummy_04', nickname: '스쿠나손가락', characterId: 'itadori_yuji', weeklyScore: 1500 },
  { id: 'dummy_05', nickname: '흑섬', characterId: 'itadori_yuji', weeklyScore: 620 },
  { id: 'dummy_06', nickname: '옥견', characterId: 'fushiguro_megumi', weeklyScore: 870 },
  { id: 'dummy_07', nickname: '시간외근무', characterId: 'nanami_kento', weeklyScore: 760 },
  { id: 'dummy_08', nickname: '공명', characterId: 'kugisaki_nobara', weeklyScore: 540 },
]

export function dummyWeeklyScores(): Record<string, number> {
  const totals: Record<string, number> = {}
  for (const participant of DUMMY_PARTICIPANTS) {
    totals[participant.characterId] = (totals[participant.characterId] ?? 0) + participant.weeklyScore
  }
  return totals
}

export const WINNER_QUOTE: Record<string, { japanese: string; korean: string }> = {
  gojo_satoru: { japanese: '大丈夫、僕最強だから。', korean: '괜찮아, 나 최강이니까.' },
  itadori_yuji: { japanese: '俺は強いから人を助ける。', korean: '나는 강하니까 사람을 돕는다.' },
}
