// 03-8 토큰 사용 확인. 보유 및 차감 후 잔액, 확인 → 학습 시작, 취소 → 목록.
// 기준: 명세 03.3 03-8, E02(연속 클릭 중복 차감 금지), Figma node 35-3616(Modal / 토큰 사용 35:4277).

import { Button } from '@/components/ui/Button'
import { CenterDialog, DialogBalance, DialogHeading } from '@/components/ui/CenterDialog'

type Props = {
  owned: number
  pending: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function TokenConfirmModal({ owned, pending, onConfirm, onCancel }: Props) {
  return (
    <CenterDialog screenId="03-8" label="토큰 사용 확인" onDismiss={onCancel}>
      <DialogHeading title="토큰 1개를 사용할까요?" description="선택한 학습을 시작합니다." />
      <DialogBalance label="보유 토큰" value={`${owned}개 → ${owned - 1}개`} />
      <div className="flex w-full flex-col gap-xs">
        <Button block disabled={pending} onClick={onConfirm}>
          토큰 1개 사용하기
        </Button>
        <Button variant="secondary" block onClick={onCancel}>
          취소
        </Button>
      </div>
    </CenterDialog>
  )
}
