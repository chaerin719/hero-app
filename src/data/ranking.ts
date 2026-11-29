// 랭킹 더미 참가자(주 마감 점수 고정)와 주간 우승 로딩 콘텐츠(실시간 서버 데이터가 아님).
// 기준: 명세 07.1(더미 참가자 고정 주차별 점수 + 로컬 사용자 실제 점수 분리 합산), 10장 '예시 점수·우승 화면 일치',
// Figma 05-1(9-2681)·05-3(35-3855)·01-6(35-2793), architecture-decisions D4.
// 캐릭터 합은 준비 상태 D의 내 기여 +150°(data/prepared)를 더했을 때 Figma 05-1 예시와 같다:
// 고죠 1,090 + 150 = 1,240 · 나루토 1,010 · 게토 880 · 옷코츠 640 · 메구미 410.
// 고죠 그룹에서 +150°는 2위(1위 210)라 마감 때 +100°를 받는다.

import type { DummyParticipant } from '@/domain/ranking'

export const DUMMY_PARTICIPANTS: DummyParticipant[] = [
  { id: 'dummy_gojo_01', nickname: '무량공처', characterId: 'gojo_satoru', weeklyScore: 210 },
  { id: 'dummy_gojo_02', nickname: '육안의주인', characterId: 'gojo_satoru', weeklyScore: 140 },
  { id: 'dummy_gojo_03', nickname: '주술고전1학년', characterId: 'gojo_satoru', weeklyScore: 130 },
  { id: 'dummy_gojo_04', nickname: '최강의제자', characterId: 'gojo_satoru', weeklyScore: 120 },
  { id: 'dummy_gojo_05', nickname: '도쿄주술고', characterId: 'gojo_satoru', weeklyScore: 110 },
  { id: 'dummy_gojo_06', nickname: '흑섬연습중', characterId: 'gojo_satoru', weeklyScore: 100 },
  { id: 'dummy_gojo_07', nickname: '반전술식', characterId: 'gojo_satoru', weeklyScore: 90 },
  { id: 'dummy_gojo_08', nickname: '영역전개', characterId: 'gojo_satoru', weeklyScore: 80 },
  { id: 'dummy_gojo_09', nickname: '무하한', characterId: 'gojo_satoru', weeklyScore: 60 },
  { id: 'dummy_gojo_10', nickname: '아오와아카', characterId: 'gojo_satoru', weeklyScore: 50 },
  { id: 'dummy_naruto_01', nickname: '나뭇잎마을', characterId: 'uzumaki_naruto', weeklyScore: 380 },
  { id: 'dummy_naruto_02', nickname: '라멘한그릇', characterId: 'uzumaki_naruto', weeklyScore: 290 },
  { id: 'dummy_naruto_03', nickname: '그림자분신', characterId: 'uzumaki_naruto', weeklyScore: 210 },
  { id: 'dummy_naruto_04', nickname: '나선환', characterId: 'uzumaki_naruto', weeklyScore: 130 },
  { id: 'dummy_geto_01', nickname: '주령조술', characterId: 'geto_suguru', weeklyScore: 340 },
  { id: 'dummy_geto_02', nickname: '청춘의여름', characterId: 'geto_suguru', weeklyScore: 290 },
  { id: 'dummy_geto_03', nickname: '극번', characterId: 'geto_suguru', weeklyScore: 250 },
  { id: 'dummy_okkotsu_01', nickname: '특급과주', characterId: 'okkotsu_yuta', weeklyScore: 270 },
  { id: 'dummy_okkotsu_02', nickname: '리카짱', characterId: 'okkotsu_yuta', weeklyScore: 220 },
  { id: 'dummy_okkotsu_03', nickname: '모방술식', characterId: 'okkotsu_yuta', weeklyScore: 150 },
  { id: 'dummy_megumi_01', nickname: '옥견', characterId: 'fushiguro_megumi', weeklyScore: 180 },
  { id: 'dummy_megumi_02', nickname: '십종영법술', characterId: 'fushiguro_megumi', weeklyScore: 130 },
  { id: 'dummy_megumi_03', nickname: '탈토', characterId: 'fushiguro_megumi', weeklyScore: 100 },
]

// 01-6 우승 로딩: 사용자 제작 우승 그림·명언·크레딧. 그림이 없으면 우승 라운지 배경 위에 글자만(01-6 예외 '에셋 실패 시 텍스트 대체').
// TODO(고객 자료): 우승 그림 권리·크레딧 확인(plan.md 7절 결정 6). 고죠 그림·크레딧은 Figma 01-6 그대로.
export type WinnerShowcase = {
  image: string | null
  quote: string | null
  credit: string | null
}

export const WINNER_BACKGROUND = '/assets/background/winner_lounge.svg'

export const WINNER_SHOWCASES: Record<string, WinnerShowcase> = {
  gojo_satoru: {
    image: '/assets/winner/gojo_satoru.webp',
    quote: '괜찮아, 나는 최강이니까',
    credit: '팬아트 created by @FOOFOO',
  },
}

const NO_SHOWCASE: WinnerShowcase = { image: null, quote: null, credit: null }

export function winnerShowcaseOf(characterId: string): WinnerShowcase {
  return WINNER_SHOWCASES[characterId] ?? NO_SHOWCASE
}
