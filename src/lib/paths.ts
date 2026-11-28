// 화면 경로. 경로 문자열은 이 파일에만 두고, 화면은 이 함수로 이동한다.
// 기준: 명세 09.4 구현 라우트 제안(React Router 문법 ':id'), design/plan.md 8절 4-3.

export const PATHS = {
  start: '/',
  anime: '/anime',
  character: '/character',
  nickname: '/onboarding/nickname',
  home: '/home',
  learn: '/learn',
  video: '/learn/video',
  clips: '/learn/video/:episodeId/clips',
  session: '/learn/session/:sessionId',
  script: '/learn/script',
  result: '/learn/result/:sessionId',
  review: '/review',
  reviewToday: '/review/today',
  reviewTodayPlay: '/review/today/play',
  reviewPractice: '/review/practice',
  savedAnime: '/review/saved/:animeId',
  savedEpisode: '/review/saved/:animeId/:episodeId',
  ranking: '/ranking',
  contribution: '/ranking/contribution',
  chat: '/chat',
  chatRoom: '/chat/:characterId',
  mypage: '/mypage',
  notifications: '/mypage/notifications',
  learningSettings: '/mypage/learning',
  subscription: '/mypage/subscription',
  pricing: '/pricing',
  prepare: '/__prepare/:id',
} as const

export function clipsPath(episodeId: string): string {
  return `/learn/video/${episodeId}/clips`
}

export function sessionPath(sessionId: string): string {
  return `/learn/session/${sessionId}`
}

export function resultPath(sessionId: string): string {
  return `/learn/result/${sessionId}`
}

// 04-7 보기 방식(회차별/종류별)은 주소에 둔다 — 04-8에서 돌아와도 유지(명세 04-7 '정렬과 필터 상태 유지').
export function savedAnimePath(animeId: string, view: 'episode' | 'type' = 'episode'): string {
  if (view === 'type') {
    return `/review/saved/${animeId}?view=type`
  }
  return `/review/saved/${animeId}`
}

// type = 04-8 종류 필터(전체/단어/대사).
export function savedEpisodePath(animeId: string, episodeId: string, type: string = 'all'): string {
  if (type === 'all') {
    return `/review/saved/${animeId}/${episodeId}`
  }
  return `/review/saved/${animeId}/${episodeId}?type=${type}`
}

// 오늘의 복습 카드(04-3~04-6). itemKey가 있으면 그 항목부터(04-2에서 항목 선택).
export function reviewTodayPlayPath(itemKey?: string): string {
  if (itemKey === undefined) {
    return '/review/today/play'
  }
  return `/review/today/play?item=${encodeURIComponent(itemKey)}`
}

// 저장함 복습(04-7·04-8 아래 버튼). episodeId가 없으면 작품 전체.
export function reviewPracticePath(animeId: string, episodeId: string | null, type: string): string {
  const params = new URLSearchParams({ anime: animeId, type })
  if (episodeId !== null) {
    params.set('episode', episodeId)
  }
  return `/review/practice?${params.toString()}`
}

export function chatRoomPath(characterId: string): string {
  return `/chat/${characterId}`
}
