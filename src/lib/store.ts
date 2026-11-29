// 저장소: Zustand 액션 하나 = 명령 하나. 각 액션은 syncPeriods(now) → 도메인 순수 함수 → set() 순서로 실행하고,
// persist가 localStorage 'hero:v1'에 RootState 전체를 저장한다.
// 기준: architecture-decisions A3·A4(command bus 대신 Zustand 액션), B7·B8(단일 키), C1·C2, 명세 E14·Q31.
// 읽기 실패·버전 불일치 때는 초기 상태로 덮어쓰지 않고 멈춘다(lib/persistStorage, B8의 '초기 상태'를 E14에 맞게 바꿈).

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { completeChat, grantAdCredit, type AdResult, type ChatExchange, type CompleteChatResult } from '@/domain/chat'
import { startClockOnInput } from '@/domain/clock'
import {
  changeLearningTarget,
  completeOnboarding,
  type LearningTargetResult,
  type OnboardingInput,
  type OnboardingResult,
} from '@/domain/onboarding'
import { syncPeriods } from '@/domain/periods'
import { changePlan, type ChangePlanResult } from '@/domain/plan'
import { completeReviewItem, openReviewRun, restartReviewRun, type ReviewItemResult } from '@/domain/review'
import { toggleSaved, writeMemo, type SaveInput } from '@/domain/saved'
import { completeSession, startSession, type CompleteResult, type StartInput, type StartResult } from '@/domain/session'
import { createInitialState, type PlanId, type ReminderRepeat, type RootState } from '@/domain/state'
import { preparedState, type PreparedId } from '@/data/prepared'
import { reviewableItems } from '@/data/savedContent'
import { DUMMY_PARTICIPANTS } from '@/data/ranking'
import { createClock } from '@/lib/clock'
import { clearStoredValue, createGuardedStorage } from '@/lib/persistStorage'

export const STORAGE_KEY = 'hero:v1'

const STORAGE_VERSION = 1

type Actions = {
  sync(): void
  noteUserInput(): void
  completeOnboarding(input: Omit<OnboardingInput, 'userId'>): OnboardingResult
  startSession(input: StartInput): StartResult
  completeSession(sessionId: string): CompleteResult
  toggleSaved(input: SaveInput): void
  writeMemo(episodeId: string, text: string): void
  openTodayReview(): void
  completeReviewItem(itemKey: string): ReviewItemResult
  restartTodayReview(): void
  grantAdCredit(adId: string): AdResult
  completeChat(exchange: ChatExchange): CompleteChatResult
  changePlan(planId: PlanId): ChangePlanResult
  changeLearningTarget(animeId: string, characterId: string): LearningTargetResult
  setNotification(key: string, value: boolean): void
  setReminder(repeat: ReminderRepeat, time: string): void
  setDisplay(key: 'showReading' | 'showKorean', value: boolean): void
  acknowledgeLevelUp(): void
  acknowledgeWeeklyResult(): void
  applyPrepared(id: PreparedId): void
}

export type HeroStore = RootState & Actions

// 저장하는 값만 골라 낸다(액션 함수 제외).
function pickRootState(store: RootState): RootState {
  return {
    user: store.user,
    wallet: store.wallet,
    ledger: store.ledger,
    sessions: store.sessions,
    saved: store.saved,
    memos: store.memos,
    activityDays: store.activityDays,
    chats: store.chats,
    completedAdIdsToday: store.completedAdIdsToday,
    weeklySnapshots: store.weeklySnapshots,
    weeklyResult: store.weeklyResult,
    levelUp: store.levelUp,
    settings: store.settings,
    clock: store.clock,
    periods: store.periods,
    missions: store.missions,
    reviewRun: store.reviewRun,
  }
}

type SetState = (partial: Partial<HeroStore>) => void
type GetState = () => HeroStore

function createStore(set: SetState, get: GetState): HeroStore {
  // 모든 액션의 첫 단계: 현재 시각으로 일·주 경계를 먼저 처리한다(C2).
  function synced(): { state: RootState; now: number } {
    const now = clock.now()
    const state = syncPeriods(pickRootState(get()), now, DUMMY_PARTICIPANTS)
    return { state, now }
  }

  return {
    ...createInitialState(),

    sync() {
      const before = pickRootState(get())
      const after = syncPeriods(before, clock.now(), DUMMY_PARTICIPANTS)
      if (after !== before) {
        set(after)
      }
    },

    noteUserInput() {
      const current = get().clock
      const next = startClockOnInput(current, clock.realNow())
      if (next !== current) {
        set({ clock: next })
      }
    },

    completeOnboarding(input) {
      const { state } = synced()
      const out = completeOnboarding(state, { ...input, userId: crypto.randomUUID() })
      set(out.state)
      return out.result
    },

    startSession(input) {
      const { state, now } = synced()
      const out = startSession(state, input, now, crypto.randomUUID())
      set(out.state)
      return out.result
    },

    completeSession(sessionId) {
      const { state, now } = synced()
      const out = completeSession(state, sessionId, now)
      set(out.state)
      return out.result
    },

    toggleSaved(input) {
      const { state, now } = synced()
      set(toggleSaved(state, input, now))
    },

    writeMemo(episodeId, text) {
      const { state } = synced()
      set(writeMemo(state, episodeId, text))
    },

    // 04-2 진입 때 오늘 대상을 고정한다(D05). 이미 오늘 목록이면 바뀌지 않는다.
    openTodayReview() {
      const { state, now } = synced()
      set(openReviewRun(state, reviewableItems(state.saved), now, Math.random))
    },

    completeReviewItem(itemKey) {
      const { state, now } = synced()
      const out = completeReviewItem(state, itemKey, now)
      set(out.state)
      return out.result
    },

    restartTodayReview() {
      const { state, now } = synced()
      set(restartReviewRun(state, now))
    },

    grantAdCredit(adId) {
      const { state } = synced()
      const out = grantAdCredit(state, adId)
      set(out.state)
      return out.result
    },

    completeChat(exchange) {
      const { state, now } = synced()
      const out = completeChat(state, exchange, now)
      set(out.state)
      return out.result
    },

    changePlan(planId) {
      const { state } = synced()
      const out = changePlan(state, planId)
      set(out.state)
      return out.result
    },

    changeLearningTarget(animeId, characterId) {
      const { state } = synced()
      const out = changeLearningTarget(state, animeId, characterId)
      set(out.state)
      return out.result
    },

    setNotification(key, value) {
      const settings = get().settings
      set({ settings: { ...settings, notifications: { ...settings.notifications, [key]: value } } })
    },

    setReminder(repeat, time) {
      set({ settings: { ...get().settings, reminderRepeat: repeat, reminderTime: time } })
    },

    setDisplay(key, value) {
      set({ settings: { ...get().settings, [key]: value } })
    },

    acknowledgeLevelUp() {
      set({ levelUp: { kind: 'none' } })
    },

    acknowledgeWeeklyResult() {
      set({ weeklyResult: { kind: 'none' } })
    },

    applyPrepared(id) {
      set(preparedState(id, clock.realNow()))
    },
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

// 저장값을 초기 상태 위에 얹는다. 최상위 값이 둘 다 객체면 한 단계 더 얹어(settings·wallet 등),
// 필드가 생기기 전의 저장값에도 새 필드의 초기값이 채워지게 한다. persist 기본 병합은 최상위만 얹는다.
// 기준: Zustand persist 'merge' 옵션(깊은 병합 예시) — https://zustand.docs.pmnd.rs/reference/integrations/persisting-store-data
function mergeStored(stored: unknown, current: HeroStore): HeroStore {
  if (!isPlainObject(stored)) {
    return current
  }
  const merged: Record<string, unknown> = { ...current }
  for (const [key, value] of Object.entries(stored)) {
    const base = merged[key]
    if (isPlainObject(base) && isPlainObject(value)) {
      merged[key] = { ...base, ...value }
      continue
    }
    merged[key] = value
  }
  return merged as HeroStore
}

export const useHeroStore = create<HeroStore>()(
  persist(createStore, {
    name: STORAGE_KEY,
    version: STORAGE_VERSION,
    storage: createGuardedStorage<RootState>(STORAGE_VERSION),
    partialize: pickRootState,
    merge: mergeStored,
  }),
)

// E14 '다시 시도': 저장값을 다시 읽는다(여전히 못 읽으면 읽기 실패 화면 그대로).
export function retryStoredState() {
  void useHeroStore.persist.rehydrate()
}

// E14 명시적 초기화: 사용자가 고른 경우에만 읽지 못한 값을 지우고 처음 상태로 시작한다.
export function resetStoredState() {
  clearStoredValue(STORAGE_KEY)
  useHeroStore.setState(createInitialState())
}

// Q31 다른 탭 변경: 같은 프로필의 다른 탭이 저장하면 이 탭도 그 값을 다시 읽는다(옛 값으로 덮어쓰지 않게).
// 기준: localStorage 'storage' 이벤트(다른 문서의 변경만 알림) — https://developer.mozilla.org/docs/Web/API/Window/storage_event
export function reloadOnOtherTabChange(event: StorageEvent) {
  if (event.key === STORAGE_KEY || event.key === null) {
    void useHeroStore.persist.rehydrate()
  }
}

function readClockSetting() {
  return useHeroStore.getState().clock
}

export const clock = createClock(readClockSetting)
