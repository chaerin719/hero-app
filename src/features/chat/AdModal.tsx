// 06-6 광고 시청 안내 + 광고 시뮬레이션(5초). 정상 완료 때만 adId로 이용권 +1을 요청한다.
// 기준: 명세 03.6 06-6, 06.3(5초 시연 타이머, adId별 +1, 중단 미지급, 중복 실행 잠금, 하루 5회), E09(한도 도달 시 재설정 시간 안내),
// QA Q25, Figma node 35-3930(Modal / 06-6 35:3989). 재생 중 화면은 Figma에 없어 같은 확인 창 틀로 만들었다.

import { useEffect, useEffectEvent, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { CenterDialog, DialogHeading } from '@/components/ui/CenterDialog'
import { DAILY_AD_LIMIT } from '@/domain/chat'
import { APP_CONFIG } from '@/lib/config'
import { useHeroStore } from '@/lib/store'
import { CreditInfoRow } from './CreditInfoRow'

const AD_SECONDS = Math.round(APP_CONFIG.adDurationMs / 1000)

// 광고 상태 전이:
// | 지금 상태          | 사건                 | 다음 상태                                 |
// | idle·cancelled     | 광고 보기            | playing(새 adId, 5초)                     |
// | playing(n초)       | 1초 경과             | playing(n-1초)                            |
// | playing(0초)       | —                    | 이용권 요청 → granted(06-7) 또는 limitReached |
// | playing            | 그만 보기            | cancelled (지급 없음)                     |
// 재생 중에는 '광고 보기' 버튼이 없어 다른 광고를 시작할 수 없다(중복 실행 잠금).
type Ad =
  | { kind: 'idle' }
  | { kind: 'playing'; adId: string; secondsLeft: number }
  | { kind: 'cancelled' }
  | { kind: 'limitReached' }

type Props = {
  onGranted: () => void
  onClose: () => void
}

export function AdModal({ onGranted, onClose }: Props) {
  const grantAdCredit = useHeroStore((store) => store.grantAdCredit)
  const adsToday = useHeroStore((store) => store.completedAdIdsToday.length)
  const credits = useHeroStore((store) => store.wallet.freeChatCredits)
  const [ad, setAd] = useState<Ad>({ kind: 'idle' })

  // 같은 adId로 두 번 불려도(개발 모드 Effect 재실행 등) 도메인이 duplicate로 막는다. duplicate = 이미 받은 이용권이라 06-7로 간다.
  const finish = useEffectEvent(function finishAd(adId: string) {
    const result = grantAdCredit(adId)
    if (result.kind === 'limitReached') {
      setAd({ kind: 'limitReached' })
      return
    }
    onGranted()
  })
  useEffect(
    function countDown() {
      if (ad.kind !== 'playing') {
        return
      }
      if (ad.secondsLeft <= 0) {
        finish(ad.adId)
        return
      }
      function tick() {
        if (ad.kind === 'playing') {
          setAd({ kind: 'playing', adId: ad.adId, secondsLeft: ad.secondsLeft - 1 })
        }
      }
      const timer = window.setTimeout(tick, 1000)
      return function cancel() {
        window.clearTimeout(timer)
      }
    },
    [ad],
  )

  function play() {
    setAd({ kind: 'playing', adId: crypto.randomUUID(), secondsLeft: AD_SECONDS })
  }
  function stop() {
    setAd({ kind: 'cancelled' })
  }

  if (ad.kind === 'playing') {
    const watchedPercent = ((AD_SECONDS - ad.secondsLeft) / AD_SECONDS) * 100
    return (
      <CenterDialog screenId="06-6" label="광고 시청 중">
        <DialogHeading compact title="광고 시청 중" description="끝까지 보면 채팅 이용권 1회를 받아요." />
        <div className="relative flex aspect-video w-full flex-col items-center justify-center gap-2xs overflow-hidden rounded-[12px] bg-text-primary text-text-on-brand">
          <span className="text-label-m text-text-disabled">광고</span>
          <span className="text-display font-bold" aria-live="polite">
            {ad.secondsLeft}
          </span>
          <span className="text-body-m text-text-disabled">초 후 이용권 지급</span>
          <span className="absolute inset-x-0 bottom-0 h-1 bg-white/20">
            <span className="block h-full bg-progress-fill transition-[width] duration-1000 ease-linear" style={{ width: `${watchedPercent}%` }} />
          </span>
        </div>
        <Button variant="secondary" block onClick={stop}>
          그만 보기
        </Button>
      </CenterDialog>
    )
  }

  const limitReached = adsToday >= DAILY_AD_LIMIT || ad.kind === 'limitReached'
  let description = '광고 1회 시청 후 채팅 이용권 1회를 받아요.'
  if (limitReached) {
    description = `오늘 광고 ${DAILY_AD_LIMIT}회를 모두 봤어요.`
  }

  return (
    <CenterDialog screenId="06-6" label="광고 시청 안내" onDismiss={onClose}>
      <DialogHeading compact title="채팅 이용권이 필요해요" description={description} />
      <CreditInfoRow label="오늘 광고 시청" value={`${adsToday} / ${DAILY_AD_LIMIT}회`} />
      <CreditInfoRow label="보유 채팅 이용권" value={`${credits}회`} />
      {ad.kind === 'cancelled' && !limitReached && <p className="w-full text-center text-body-m text-text-warning">광고를 끝까지 봐야 이용권을 받을 수 있어요.</p>}
      {limitReached && <p className="w-full text-center text-body-m text-text-warning">자정(00:00)에 다시 {DAILY_AD_LIMIT}회 볼 수 있어요.</p>}
      <div className="flex w-full flex-col gap-xs">
        <Button block disabled={limitReached} onClick={play}>
          광고 보고 이용권 받기
        </Button>
        <Button variant="secondary" block onClick={onClose}>
          나중에 하기
        </Button>
      </div>
    </CenterDialog>
  )
}
