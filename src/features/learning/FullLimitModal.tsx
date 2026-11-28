// 전체 영상 제한 안내(공통 제한 안내, 번호 없는 상태). 요금제 또는 클립으로 유도.
// 기준: 명세 03.3 03-2 예외(전체 제한 초과 시 안내 및 요금제/클립 유도), E03.

import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { PATHS } from '@/lib/paths'

type Props = {
  onClips: () => void
  onClose: () => void
}

export function FullLimitModal({ onClips, onClose }: Props) {
  const navigate = useNavigate()
  function openPricing() {
    navigate(PATHS.pricing)
  }
  return (
    <Modal screenId="03-2-limit" title="전체 보기를 모두 사용했어요" onDismiss={onClose}>
      <p className="text-body-m text-text-tertiary">클립으로 학습하거나 요금제를 바꿔 보세요.</p>
      <div className="mt-xl flex gap-sm">
        <Button variant="secondary" block onClick={onClips}>
          클립 보기
        </Button>
        <Button block onClick={openPricing}>
          요금제 보기
        </Button>
      </div>
    </Modal>
  )
}
