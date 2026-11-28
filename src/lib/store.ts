// 저장소: Zustand 액션 하나 = 명령 하나. 각 액션은 syncPeriods(now) → 도메인 순수 함수 → set() 순서로 실행하고,
// persist가 localStorage 'hero:v1'에 RootState 전체를 저장한다.
// 기준: architecture-decisions A3·A4(command bus 대신 Zustand 액션), B7·B8(단일 키·버전 불일치 시 초기 상태), C1·C2.

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { completeChat, grantAdCredit, type AdResult, type ChatExchange, type CompleteChatResult } from '@/domain/chat'
import { startClockOnInput } from '@/domain/clock'
import { completeOnboarding, selectCharacter, type OnboardingInput, type OnboardingResult } from '@/domain/onboarding'
import { syncPeriods } from '@/domain/periods'
import { changePlan, type ChangePlanResult } from '@/domain/plan'
import { completeReviewItem, openReviewRun, restartReviewRun, type ReviewItemResult } from '@/domain/review'
import { toggleSaved, writeMemo, type SaveInput } from '@/domain/saved'
import { completeSession, startSession, type CompleteResult, type StartInput, type StartResult } from '@/domain/session'
import { createInitialState, type PlanId, type RootState } from '@/domain/state'
import { preparedState, type PreparedId } from '@/data/prepared'
import { reviewableItems } from '@/data/savedContent'
import { dummyWeeklyScores } from '@/data/ranking'
import { createClock } from '@/lib/clock'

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
  selectCharacter(animeId: string, characterId: string): void
  setNotification(key: string, value: boolean): void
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
    const state = syncPeriods(pickRootState(get()), now, dummyWeeklyScores())
    return { state, now }
  }

  return {
    ...createInitialState(),

    sync() {
      const before = pickRootState(get())
      const after = syncPeriods(before, clock.now(), dummyWeeklyScores())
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

    selectCharacter(animeId, characterId) {
      const { state } = synced()
      set(selectCharacter(state, animeId, characterId))
    },

    setNotification(key, value) {
      const settings = get().settings
      set({ settings: { ...settings, notifications: { ...settings.notifications, [key]: value } } })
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

export const useHeroStore = create<HeroStore>()(
  persist(createStore, {
    name: STORAGE_KEY,
    version: STORAGE_VERSION,
    partialize: pickRootState,
  }),
)

function readClockSetting() {
  return useHeroStore.getState().clock
}

export const clock = createClock(readClockSetting)
