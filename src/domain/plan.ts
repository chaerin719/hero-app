// 요금제 표와 요금제 변경(시뮬레이션, 실결제 없음).
// 기준: 명세 06.1 요금제, 07-5, E13, D07(월중 상향은 월 지급 한도 차액만), QA Q30.

import type { PlanId, RootState } from './state'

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

// 하향은 남은 추가 토큰을 유지한다(D07).
// TODO(5-6): KST 월 경계에서 월 추가 토큰 만료·새 플랜 지급(C3에서 제외, 시연에 월 경계 없음).
export function changePlan(state: RootState, planId: PlanId): { state: RootState; result: ChangePlanResult } {
  if (state.user === null) {
    return { state, result: { kind: 'samePlan' } }
  }
  if (state.user.planId === planId) {
    return { state, result: { kind: 'samePlan' } }
  }
  const limit = planConfig(planId).monthlyTokens
  const grantedTokens = Math.max(0, limit - state.wallet.monthlyGrantedThisMonth)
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
