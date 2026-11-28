// 요금제 표, 요금제 변경, 월 추가 토큰 갱신(실결제 없음).
// 기준: 명세 06.1 요금제, 07-5, E13, D07(KST 달력 월 · 월중 상향은 월 지급 한도 차액만 · 하향은 남은 추가분 유지), QA Q30.

import type { PlanId, RootState, Wallet } from './state'

export type PlanConfig = {
  planId: PlanId
  nameKo: string
  priceWon: number
  monthlyTokens: number
}

export const PLANS: PlanConfig[] = [
  { planId: 'FREE', nameKo: '무료', priceWon: 0, monthlyTokens: 0 },
  { planId: 'SUPER', nameKo: 'SUPER', priceWon: 15000, monthlyTokens: 100 },
  { planId: 'PREMIUM', nameKo: 'PREMIUM', priceWon: 25000, monthlyTokens: 300 },
]

export type ChangePlanResult = { kind: 'changed'; grantedTokens: number } | { kind: 'samePlan' }

export function planConfig(planId: PlanId): PlanConfig {
  const config = PLANS.find((plan) => plan.planId === planId)
  if (config === undefined) {
    throw new Error(`알 수 없는 요금제: ${planId}`)
  }
  return config
}

// 이 요금제로 바꾸면 이번 달에 더 받을 추가 토큰: 새 요금제 한도 − 이번 달 이미 받은 양(D07, 100→300은 +200).
// 07-5 확인 창의 예고와 실제 지급이 같은 값을 쓴다.
export function grantableTokens(wallet: Wallet, planId: PlanId): number {
  return Math.max(0, planConfig(planId).monthlyTokens - wallet.monthlyGrantedThisMonth)
}

// 이번 달 지급 한도(monthlyGrantedThisMonth)까지 이미 받은 만큼은 다시 주지 않는다: 재선택·상향 반복 지급 불가(D07).
// 하향은 남은 추가 토큰을 유지한다. SUPER 채팅 사용량·FREE 이용권·전체 영상 사용량은 건드리지 않는다(D07).
export function changePlan(state: RootState, planId: PlanId): { state: RootState; result: ChangePlanResult } {
  if (state.user === null) {
    return { state, result: { kind: 'samePlan' } }
  }
  if (state.user.planId === planId) {
    return { state, result: { kind: 'samePlan' } }
  }
  const grantedTokens = grantableTokens(state.wallet, planId)
  const wallet = {
    ...state.wallet,
    monthlyTokens: state.wallet.monthlyTokens + grantedTokens,
    monthlyGrantedThisMonth: state.wallet.monthlyGrantedThisMonth + grantedTokens,
  }
  return {
    state: { ...state, user: { ...state.user, planId }, wallet },
    result: { kind: 'changed', grantedTokens },
  }
}

// 새 KST 달(syncPeriods가 부른다): 남은 추가분은 만료하고 지금 요금제 한도로 새로 지급한다(D07).
export function renewMonthlyTokens(state: RootState): RootState {
  const limit = state.user === null ? 0 : planConfig(state.user.planId).monthlyTokens
  return {
    ...state,
    wallet: { ...state.wallet, monthlyTokens: limit, monthlyGrantedThisMonth: limit },
  }
}
