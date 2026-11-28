// 저장 상태의 모양과 초기값. localStorage 'hero:v1' 하나에 이 RootState 전체를 저장한다.
// 기준: 명세 09.2 저장 모델, design/architecture-decisions.md B절.
// 명세와 다른 곳: 원장은 호감도 지급만(B1), 지갑은 잔액만(B2), 레벨·배경·streak는 저장하지 않고 계산(B11),
// revision·백업(B9)·demoMode(D1)는 두지 않는다.

export type PlanId = 'FREE' | 'SUPER' | 'PREMIUM'

export type ContentType = 'FULL' | 'CLIP' | 'SCRIPT'

export type GrantKind = ContentType | 'CHAT' | 'REVIEW' | 'MISSION' | 'RANK_REWARD' | 'PREPARED'

export type User = {
  id: string
  nickname: string
  selectedAnimeId: string
  selectedCharacterId: string
  planId: PlanId
}

export type Wallet = {
  dailyTokens: number
  monthlyTokens: number
  // 이번 달 월 추가 토큰으로 이미 지급한 양. D07 상향 차액 지급에 쓴다.
  monthlyGrantedThisMonth: number
  freeChatCredits: number
  superChatRemaining: number
  adsCompletedToday: number
  fullUsedToday: number
  freeTrialUsed: boolean
}

// 호감도 지급 원장 한 줄. key = 명세 05.1 유일 키(B3).
export type AffinityGrant = {
  key: string
  kind: GrantKind
  characterId: string
  amount: number
  at: string
  dateKey: string
  weekKey: string
  rankingEligible: boolean
}

export type SessionStatus = 'started' | 'completed'

export type LearningSession = {
  id: string
  characterId: string
  contentType: ContentType
  contentId: string
  status: SessionStatus
  startedAt: string
}

export type SavedItemType = 'word' | 'dialogue'

export type SavedItem = {
  type: SavedItemType
  itemId: string
  animeId: string
  episodeId: string | null
  savedAt: string
}

export type ChatMessage = {
  id: string
  role: 'user' | 'character'
  japanese: string
  reading: string
  korean: string
  at: string
}

export type ChatThread = {
  currentNodeId: string
  messages: ChatMessage[]
}

export type WeeklySnapshot = {
  weekKey: string
  characterTotals: Record<string, number>
  winnerCharacterId: string
}

export type WeeklyResult = { kind: 'none' } | { kind: 'pending'; weekKey: string }

export type LevelUp = { kind: 'none' } | { kind: 'pending'; characterId: string; level: number }

// 시계 설정. 'frozen'은 준비 상태 D(일요일 23:58)에서 첫 사용자 입력 전까지 멈춘 시계(D3).
export type ClockSetting =
  | { kind: 'real' }
  | { kind: 'frozen'; atMs: number }
  | { kind: 'running'; baseMs: number; realStartMs: number }

export type Periods = {
  dateKey: string
  weekKey: string
}

export type Settings = {
  notifications: Record<string, boolean>
  showReading: boolean
  showKorean: boolean
}

export type RootState = {
  user: User | null
  wallet: Wallet
  ledger: AffinityGrant[]
  sessions: LearningSession[]
  saved: SavedItem[]
  // 영상 메모장(03-3). 키 = 회차 id.
  memos: Record<string, string>
  activityDays: string[]
  chats: Record<string, ChatThread>
  weeklySnapshots: WeeklySnapshot[]
  weeklyResult: WeeklyResult
  levelUp: LevelUp
  settings: Settings
  clock: ClockSetting
  periods: Periods | null
  // TODO(5-3): 데일리 미션(Mission[]) — 발표용 고정 목록.
  // TODO(5-4): 오늘의 복습 스냅샷(ReviewRun) — 진행 복원.
}

export const DAILY_FREE_TOKENS = 3

export const SUPER_DAILY_CHATS = 5

export function createInitialState(): RootState {
  return {
    user: null,
    wallet: {
      dailyTokens: DAILY_FREE_TOKENS,
      monthlyTokens: 0,
      monthlyGrantedThisMonth: 0,
      freeChatCredits: 0,
      superChatRemaining: SUPER_DAILY_CHATS,
      adsCompletedToday: 0,
      fullUsedToday: 0,
      freeTrialUsed: false,
    },
    ledger: [],
    sessions: [],
    saved: [],
    memos: {},
    activityDays: [],
    chats: {},
    weeklySnapshots: [],
    weeklyResult: { kind: 'none' },
    levelUp: { kind: 'none' },
    settings: {
      notifications: { study: true, ranking: true, event: false },
      showReading: true,
      showKorean: true,
    },
    clock: { kind: 'real' },
    periods: null,
  }
}

// 사용자가 반드시 있어야 하는 액션에서 쓴다. 온보딩 전 호출은 화면 연결 오류다.
export function requireUser(state: RootState): User {
  if (state.user === null) {
    throw new Error('온보딩 전에는 이 동작을 할 수 없다')
  }
  return state.user
}
