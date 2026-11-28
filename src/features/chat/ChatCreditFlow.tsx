// 채팅을 보낼 수 없을 때 띄우는 창들: FREE 0회 → 06-6 광고 → 06-7 이용권 지급, SUPER 0회 → 다음 날·PREMIUM 안내.
// 채팅 목록(06-1)과 채팅방(06-2) 두 곳에서 같은 흐름을 쓴다.
// 기준: 명세 02장 채팅 흐름(부족 시 06-6 → 06-7 → 06-2), 06.3(SUPER 소진 시 다음 날 또는 PREMIUM 안내).

import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/Button'
import { CenterDialog, DialogHeading } from '@/components/ui/CenterDialog'
import { SUPER_DAILY_CHATS } from '@/domain/state'
import { PATHS } from '@/lib/paths'
import { AdModal } from './AdModal'
import { ChatCreditModal } from './ChatCreditModal'

export type CreditNeed = 'needAd' | 'dailyLimit'

// 흐름 상태 전이:
// | 지금 상태  | 사건                   | 다음 상태          |
// | ad         | 광고 정상 완료(+1회)   | granted            |
// | ad·granted | 나중에 하기            | 닫힘(onClose)      |
// | granted    | 채팅 시작하기          | 채팅(onStart)      |
// | dailyLimit | 확인 / 요금제 보기     | 닫힘 / 요금제 화면 |
type Step = { kind: 'ad' } | { kind: 'granted' } | { kind: 'dailyLimit' }

type Props = {
  need: CreditNeed
  characterId: string
  onStart: () => void
  onClose: () => void
}

function firstStep(need: CreditNeed): Step {
  if (need === 'dailyLimit') {
    return { kind: 'dailyLimit' }
  }
  return { kind: 'ad' }
}

export function ChatCreditFlow({ need, characterId, onStart, onClose }: Props) {
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>(firstStep(need))

  function showGranted() {
    setStep({ kind: 'granted' })
  }
  function openPricing() {
    navigate(PATHS.pricing)
  }

  if (step.kind === 'ad') {
    return <AdModal onGranted={showGranted} onClose={onClose} />
  }
  if (step.kind === 'granted') {
    return <ChatCreditModal characterId={characterId} onStart={onStart} onClose={onClose} />
  }
  return (
    <CenterDialog screenId="06-1" label="오늘 채팅 소진" onDismiss={onClose}>
      <DialogHeading compact title="오늘 채팅을 모두 썼어요" description={`SUPER는 매일 ${SUPER_DAILY_CHATS}회 대화할 수 있어요. 자정에 다시 채워져요.`} />
      <p className="w-full text-center text-body-m text-text-tertiary">PREMIUM은 횟수 제한 없이 대화할 수 있어요.</p>
      <div className="flex w-full flex-col gap-xs">
        <Button block onClick={onClose}>
          확인
        </Button>
        <Button variant="secondary" block onClick={openPricing}>
          요금제 보기
        </Button>
      </div>
    </CenterDialog>
  )
}
