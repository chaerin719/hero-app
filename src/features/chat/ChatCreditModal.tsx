// 06-7 채팅 이용권 지급. 광고 정상 완료 뒤 보유 이용권·오늘 광고 횟수, 채팅 시작 또는 나중에(닫아도 잔액 유지).
// 기준: 명세 03.6 06-7, Figma node 35-4004(Modal / 06-7 35:4063 — 완료 원 104px은 03-10·04-6과 같은 모양).

import { Button } from '@/components/ui/Button'
import { CenterDialog, DialogHeading } from '@/components/ui/CenterDialog'
import { characterShortName } from '@/data/content'
import { DAILY_AD_LIMIT } from '@/domain/chat'
import { withParticle } from '@/lib/korean'
import { useHeroStore } from '@/lib/store'
import { CreditInfoRow } from './CreditInfoRow'

type Props = {
  characterId: string
  onStart: () => void
  onClose: () => void
}

export function ChatCreditModal({ characterId, onStart, onClose }: Props) {
  const adsToday = useHeroStore((store) => store.completedAdIdsToday.length)
  const credits = useHeroStore((store) => store.wallet.freeChatCredits)
  return (
    <CenterDialog screenId="06-7" label="채팅 이용권 지급" onDismiss={onClose}>
      <div className="flex size-[104px] items-center justify-center rounded-full bg-gradient-to-r from-done-from to-done-to">
        <img src="/assets/icon/check.svg" alt="" width={32.3333} height={22.5833} draggable={false} />
      </div>
      <DialogHeading compact title="채팅 이용권을 받았어요!" description={`${withParticle(characterShortName(characterId), '와', '과')} 일본어로 대화해 보세요.`} />
      <CreditInfoRow label="보유 채팅 이용권" value={`${credits}회`} />
      <CreditInfoRow label="오늘 광고 시청" value={`${adsToday} / ${DAILY_AD_LIMIT}회`} />
      <div className="flex w-full flex-col gap-xs">
        <Button block onClick={onStart}>
          채팅 시작하기
        </Button>
        <Button variant="secondary" block onClick={onClose}>
          나중에 하기
        </Button>
      </div>
    </CenterDialog>
  )
}
