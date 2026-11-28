// 03-9 토큰 부족. 보유량과 필요량, 요금제 확인(07-5) 또는 닫기. 광고로 학습 토큰을 주지 않는다.
// 기준: 명세 03.3 03-9(뒤로가기 시 기존 목록 유지), 06.1, E03, Figma node 35-3687(Modal / 토큰 부족 35:4288).
// 요금제 화면은 목록 위로 쌓이고(push) 07-5의 뒤로가 이 목록으로 돌아온다.

import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/Button'
import { CenterDialog, DialogBalance, DialogHeading } from '@/components/ui/CenterDialog'
import { PATHS } from '@/lib/paths'

type Props = {
  owned: number
  onClose: () => void
}

export function TokenShortageModal({ owned, onClose }: Props) {
  const navigate = useNavigate()
  function openPricing() {
    onClose()
    navigate(PATHS.pricing)
  }
  return (
    <CenterDialog screenId="03-9" label="토큰 부족" onDismiss={onClose}>
      <DialogHeading title="토큰이 부족해요" description="학습하려면 토큰 1개가 필요해요." />
      <DialogBalance label="현재 보유 토큰" value={`${owned}개`} />
      <div className="flex w-full flex-col gap-xs">
        <Button block onClick={openPricing}>
          요금제 확인하기
        </Button>
        <Button variant="secondary" block onClick={onClose}>
          나중에 하기
        </Button>
      </div>
    </CenterDialog>
  )
}
