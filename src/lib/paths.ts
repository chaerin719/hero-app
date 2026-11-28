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

export function savedAnimePath(animeId: string): string {
  return `/review/saved/${animeId}`
}

export function savedEpisodePath(animeId: string, episodeId: string): string {
  return `/review/saved/${animeId}/${episodeId}`
}

export function chatRoomPath(characterId: string): string {
  return `/chat/${characterId}`
}
