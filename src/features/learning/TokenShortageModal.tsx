// 03-9 토큰 부족. 보유량 0과 필요량, 요금제 확인(07-5) 또는 닫기. 광고로 학습 토큰을 주지 않는다.
// 기준: 명세 03.3 03-9, 06.1, E03, Figma node 35-3687.

import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { PATHS } from '@/lib/paths'

type Props = {
  owned: number
  onClose: () => void
}

export function TokenShortageModal({ owned, onClose }: Props) {
  const navigate = useNavigate()
  function openPricing() {
    navigate(PATHS.pricing)
  }
  return (
    <Modal screenId="03-9" title="토큰이 부족해요" onDismiss={onClose}>
      <p className="text-body-l">보유 {owned}개 · 필요 1개</p>
      <p className="mt-xs text-body-m text-text-tertiary">무료 토큰은 매일 자정에 3개까지 채워져요.</p>
      <div className="mt-xl flex gap-sm">
        <Button variant="secondary" block onClick={onClose}>
          닫기
        </Button>
        <Button block onClick={openPricing}>
          요금제 보기
        </Button>
      </div>
    </Modal>
  )
}
