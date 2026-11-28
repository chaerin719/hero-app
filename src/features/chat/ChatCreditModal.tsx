// 06-7 채팅 이용권 지급. 광고 완료 후 +1회, 채팅 시작 또는 닫기(닫아도 잔액 유지).
// 기준: 명세 03.6 06-7, Figma node 35-4004.

import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'

type Props = {
  credits: number
  onStart: () => void
  onClose: () => void
}

export function ChatCreditModal({ credits, onStart, onClose }: Props) {
  return (
    <Modal screenId="06-7" title="채팅 이용권 +1" onDismiss={onClose}>
      <p className="text-body-l">보유 이용권 {credits}회</p>
      <div className="mt-xl flex gap-sm">
        <Button variant="secondary" block onClick={onClose}>
          닫기
        </Button>
        <Button block onClick={onStart}>
          채팅 시작
        </Button>
      </div>
    </Modal>
  )
}
