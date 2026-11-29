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

// 마감한 주의 내 개인 기여도 결과 한 줄(캐릭터별 경쟁 그룹, D08). reward = 원장에 지급한 순위 보상(0이면 없음).
export type MyWeeklyResult = {
  characterId: string
  score: number
  rank: number
  reward: number
}

// 마감한 주의 확정 결과(07.1 월요일 00:00 스냅샷). myResults = 내가 양수 점수로 기여한 캐릭터만.
export type WeeklySnapshot = {
  weekKey: string
  characterTotals: Record<string, number>
  winnerCharacterId: string
  myResults: MyWeeklyResult[]
}

export type WeeklyResult = { kind: 'none' } | { kind: 'pending'; weekKey: string }

// fromLevel = 팝업을 확인하기 전 마지막으로 본 레벨. 그사이 새로 열린 배경을 02-3에 알린다(E11).
export type LevelUp = { kind: 'none' } | { kind: 'pending'; characterId: string; fromLevel: number; level: number }

export type MissionId = 'clip_1' | 'script_2' | 'review'

// 미션 진행도를 올리는 완료 이벤트. 학습 유형은 세션 완료, REVIEW는 오늘의 복습 목록 전체 완료.
export type MissionEvent = ContentType | 'REVIEW'

// 달성 = progress가 target에 닿음. 진행도는 target에서 멈춘다(05.3 상한).
export type Mission = {
  id: MissionId
  event: MissionEvent
  target: number
  progress: number
}

// 하루치 미션 목록. dateKey가 오늘이 아니면 새 목록으로 바꾼다(05.3 자정 생성).
export type DailyMissions = {
  dateKey: string
  items: Mission[]
}

export type ReviewRunStatus = 'inProgress' | 'completed'

// 오늘의 복습 스냅샷(명세 09.2 ReviewRun). 날짜 최초 진입 때 대상을 고정하고 진행을 저장해 도중 종료 뒤 복원한다(D05).
// items는 저장 항목의 사본이라 저장을 해제해도 그날 목록에 남는다. characterId = 보상 귀속 캐릭터(D06).
// 명세의 rewardEventId는 두지 않는다: 보상 중복은 원장 유일 키(review:userId:date)가 막는다.
export type ReviewRun = {
  dateKey: string
  characterId: string
  items: SavedItem[]
  completedKeys: string[]
  status: ReviewRunStatus
}

// 시계 설정. 'frozen'은 준비 상태 D(일요일 23:58)에서 첫 사용자 입력 전까지 멈춘 시계(D3).
export type ClockSetting =
  | { kind: 'real' }
  | { kind: 'frozen'; atMs: number }
  | { kind: 'running'; baseMs: number; realStartMs: number }

// 마지막 동기화의 KST 날짜·주차. 달 경계(D07)는 dateKey의 'YYYY-MM'으로 본다.
export type Periods = {
  dateKey: string
  weekKey: string
}

// 학습 리마인드 반복(07-2 '매일'). 실제 알림은 보내지 않고 설정만 저장·복원한다(OS 푸시 미연동).
export type ReminderRepeat = 'daily' | 'weekdays' | 'off'

export type Settings = {
  // 07-2 켜기/끄기 항목. 키 = 항목 이름(review·event·notice).
  notifications: Record<string, boolean>
  reminderRepeat: ReminderRepeat
  // 'HH:MM'
  reminderTime: string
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
  // 오늘 정상 완료한 광고 id(06.3 adId별 1회). 개수 = 오늘 광고 시청 횟수. 자정에 비운다.
  // 지갑 밖에 둔 까닭: persist 기본 병합은 최상위 키만 채워, 옛 저장값에도 초기값 []가 들어간다.
  completedAdIdsToday: string[]
  weeklySnapshots: WeeklySnapshot[]
  weeklyResult: WeeklyResult
  levelUp: LevelUp
  settings: Settings
  clock: ClockSetting
  periods: Periods | null
  missions: DailyMissions | null
  reviewRun: ReviewRun | null
}

// 07-2 켜기/끄기 항목의 처음 값(Figma 9-3132: 복습 켜짐 · 이벤트 꺼짐 · 공지 켜짐).
export const DEFAULT_NOTIFICATIONS: Record<string, boolean> = { review: true, event: false, notice: true }

// 저장값에 없는 항목(항목이 생기기 전 저장값)은 처음 값으로 본다.
export function notificationEnabled(settings: Settings, key: string): boolean {
  return settings.notifications[key] ?? DEFAULT_NOTIFICATIONS[key] ?? false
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
      fullUsedToday: 0,
      freeTrialUsed: false,
    },
    ledger: [],
    sessions: [],
    saved: [],
    memos: {},
    activityDays: [],
    chats: {},
    completedAdIdsToday: [],
    weeklySnapshots: [],
    weeklyResult: { kind: 'none' },
    levelUp: { kind: 'none' },
    settings: {
      notifications: { ...DEFAULT_NOTIFICATIONS },
      reminderRepeat: 'daily',
      reminderTime: '20:00',
      showReading: true,
      showKorean: true,
    },
    clock: { kind: 'real' },
    periods: null,
    missions: null,
    reviewRun: null,
  }
}

// 사용자가 반드시 있어야 하는 액션에서 쓴다. 온보딩 전 호출은 화면 연결 오류다.
export function requireUser(state: RootState): User {
  if (state.user === null) {
    throw new Error('온보딩 전에는 이 동작을 할 수 없다')
  }
  return state.user
}
