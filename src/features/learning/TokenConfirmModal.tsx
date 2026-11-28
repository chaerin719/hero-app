// 03-8 토큰 사용 확인. 보유 및 차감 후 잔액, 확인 → 학습 시작, 취소 → 목록.
// 기준: 명세 03.3 03-8, E02(연속 클릭 중복 차감 금지), Figma node 35-3616.

import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'

type Props = {
  owned: number
  pending: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function TokenConfirmModal({ owned, pending, onConfirm, onCancel }: Props) {
  return (
    <Modal screenId="03-8" title="토큰 1개를 사용할까요?" onDismiss={onCancel}>
      <p className="text-body-l">
        보유 {owned}개 → 사용 후 {owned - 1}개
      </p>
      <div className="mt-xl flex gap-sm">
        <Button variant="secondary" block onClick={onCancel}>
          취소
        </Button>
        <Button block disabled={pending} onClick={onConfirm}>
          학습 시작
        </Button>
      </div>
    </Modal>
  )
}
