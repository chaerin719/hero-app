// 07-5 요금제 변경 확인 · 완료 창. 07-5 '선택'과 07-4 '구독 해지'(FREE로 변경)가 같이 쓴다.
// 기준: 명세 03.7 07-5(변경 확인, 상태 즉시 반영, 실제 청구 없음), 06.1('요금제 전환 시 시뮬레이션임을 명시'), D07, E13.
// Figma에 확인 창이 없어 03-8 확인 창 틀(CenterDialog)을 쓴다.
// '시뮬레이션' 표기: 결제 확인 창 한 곳에만 '테스트 결제' 한 줄을 둔다(design/plan.md 8절 5-6 결정 —
// App Store 샌드박스 결제 창의 '[Environment: Sandbox]'처럼 실제 서비스도 테스트 결제는 결제 창에서 알린다). 다른 화면엔 표시하지 않는다.

import { useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/Button'
import { CenterDialog, DialogBalance, DialogHeading } from '@/components/ui/CenterDialog'
import { grantableTokens, planConfig } from '@/domain/plan'
import type { PlanId } from '@/domain/state'
import { useHeroStore } from '@/lib/store'

export type PlanDialog = { kind: 'none' } | { kind: 'confirm'; planId: PlanId } | { kind: 'done'; planId: PlanId; grantedTokens: number }

export function planLabel(planId: PlanId): string {
  return `${planConfig(planId).nameKo} 요금제`
}

export function formatPrice(priceWon: number): string {
  return `₩${priceWon.toLocaleString('ko-KR')}`
}

type ConfirmProps = {
  planId: PlanId
  grantableTokens: number
  monthlyTokens: number
  onConfirm: () => void
  onCancel: () => void
}

// 확인 창 설명: 상향이면 이번 달 받을 추가 토큰, 이미 받았으면 그 사실, FREE로 내리면 남은 추가 토큰 유지(D07).
function confirmDescription(planId: PlanId, grantableTokens: number, monthlyTokens: number): string {
  if (grantableTokens > 0) {
    return `바로 적용되고, 추가 토큰 ${grantableTokens}개를 받아요.`
  }
  if (planId === 'FREE' && monthlyTokens > 0) {
    return `남은 추가 토큰 ${monthlyTokens}개는 이번 달까지 쓸 수 있어요.`
  }
  if (planConfig(planId).monthlyTokens > 0) {
    return '이번 달 추가 토큰은 이미 받았어요.'
  }
  return '바로 적용돼요.'
}

export function PlanConfirmDialog({ planId, grantableTokens, monthlyTokens, onConfirm, onCancel }: ConfirmProps) {
  const plan = planConfig(planId)
  return (
    <CenterDialog screenId="07-5-confirm" label="요금제 변경 확인" onDismiss={onCancel}>
      <DialogHeading title={`${planLabel(planId)}로 변경할까요?`} description={confirmDescription(planId, grantableTokens, monthlyTokens)} />
      <DialogBalance label="월 요금" value={formatPrice(plan.priceWon)} />
      <div className="flex w-full flex-col gap-xs">
        <Button block onClick={onConfirm}>
          변경하기
        </Button>
        <Button variant="secondary" block onClick={onCancel}>
          취소
        </Button>
      </div>
      <p className="text-[13px] text-text-tertiary">테스트 결제 · 실제로 청구되지 않아요.</p>
    </CenterDialog>
  )
}

type DoneProps = {
  planId: PlanId
  grantedTokens: number
  onClose: () => void
}

export function PlanDoneDialog({ planId, grantedTokens, onClose }: DoneProps) {
  const description = grantedTokens > 0 ? `이번 달 추가 토큰 ${grantedTokens}개를 받았어요.` : `지금부터 ${planLabel(planId)} 혜택이 적용돼요.`
  return (
    <CenterDialog screenId="07-5-done" label="요금제 변경 완료" onDismiss={onClose}>
      <DialogHeading title={`${planLabel(planId)}를 시작했어요`} description={description} />
      <Button block onClick={onClose}>
        확인
      </Button>
    </CenterDialog>
  )
}

// 요금제 변경 창 상태:
// | 지금 상태 | 사건                         | 다음 상태                       |
// | none      | 다른 요금제 선택             | confirm                         |
// | confirm   | 취소·딤                      | none                            |
// | confirm   | 변경하기 → changed           | done(받은 추가 토큰)            |
// | confirm   | 변경하기 → samePlan(연타 등) | none                            |
// | done      | 확인·딤                      | none                            |
export function usePlanChange(): { choose: (planId: PlanId) => void; dialog: ReactNode } {
  const wallet = useHeroStore((store) => store.wallet)
  const changePlan = useHeroStore((store) => store.changePlan)
  const [state, setState] = useState<PlanDialog>({ kind: 'none' })

  function choose(planId: PlanId) {
    setState({ kind: 'confirm', planId })
  }
  function close() {
    setState({ kind: 'none' })
  }
  function confirm() {
    if (state.kind !== 'confirm') {
      return
    }
    const result = changePlan(state.planId)
    if (result.kind === 'changed') {
      setState({ kind: 'done', planId: state.planId, grantedTokens: result.grantedTokens })
      return
    }
    close()
  }

  let dialog: ReactNode = null
  if (state.kind === 'confirm') {
    dialog = (
      <PlanConfirmDialog
        planId={state.planId}
        grantableTokens={grantableTokens(wallet, state.planId)}
        monthlyTokens={wallet.monthlyTokens}
        onConfirm={confirm}
        onCancel={close}
      />
    )
  }
  if (state.kind === 'done') {
    dialog = <PlanDoneDialog planId={state.planId} grantedTokens={state.grantedTokens} onClose={close} />
  }
  return { choose, dialog }
}
