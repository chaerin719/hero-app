// 06-6 광고 시청 안내. 오늘 광고 횟수, 광고 시뮬레이션(5초) 시작·중단. 완료 시 이용권 +1.
// 기준: 명세 03.6 06-6, 06.3(5초 시연 타이머, 중단 미지급, 하루 5회), E09, Figma node 35-3930.
// TODO(5-5): 광고 화면 디자인, adId별 1회 지급, 한도 도달 시 재설정 시간 안내.

import { useEffect, useEffectEvent, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { DAILY_AD_LIMIT } from '@/domain/chat'
import { APP_CONFIG } from '@/lib/config'
import { useHeroStore } from '@/lib/store'

// 광고 상태 전이:
// | 지금 상태 | 사건        | 다음 상태                         |
// | idle      | 광고 보기   | playing                           |
// | playing   | 5초 경과    | completed (이용권 +1 → 06-7)      |
// | playing   | 중단        | cancelled (지급 없음)             |
// | cancelled | 다시 보기   | playing                           |
type Ad = { kind: 'idle' } | { kind: 'playing' } | { kind: 'cancelled' } | { kind: 'limitReached' }

type Props = {
  adsToday: number
  onCompleted: () => void
  onClose: () => void
}

export function AdModal({ adsToday, onCompleted, onClose }: Props) {
  const grantAdCredit = useHeroStore((store) => store.grantAdCredit)
  const [ad, setAd] = useState<Ad>({ kind: 'idle' })

  // 부모가 다시 그려도 5초 타이머가 다시 시작되지 않도록 완료 처리는 Effect Event로 둔다.
  const finish = useEffectEvent(function finishAd() {
    const result = grantAdCredit()
    if (result.kind === 'granted') {
      onCompleted()
      return
    }
    setAd({ kind: 'limitReached' })
  })
  useEffect(
    function finishAdLater() {
      if (ad.kind !== 'playing') {
        return
      }
      const timer = window.setTimeout(finish, APP_CONFIG.adDurationMs)
      return function cancel() {
        window.clearTimeout(timer)
      }
    },
    [ad],
  )

  function play() {
    setAd({ kind: 'playing' })
  }
  function stop() {
    setAd({ kind: 'cancelled' })
  }

  const limitReached = adsToday >= DAILY_AD_LIMIT || ad.kind === 'limitReached'

  if (ad.kind === 'playing') {
    return (
      <Modal screenId="06-6" title="광고 재생 중">
        <div className="flex aspect-video items-center justify-center rounded-lg bg-text-primary text-text-on-brand">광고</div>
        <Button variant="secondary" block className="mt-md" onClick={stop}>
          그만 보기
        </Button>
      </Modal>
    )
  }

  return (
    <Modal screenId="06-6" title="광고 보고 채팅 이용권 받기" onDismiss={onClose}>
      <p className="text-body-l">
        오늘 {adsToday} / {DAILY_AD_LIMIT}회 시청
      </p>
      {ad.kind === 'cancelled' && <p className="mt-xs text-body-m text-text-warning">광고를 끝까지 보면 이용권을 받아요.</p>}
      {limitReached && <p className="mt-xs text-body-m text-text-warning">오늘은 더 볼 수 없어요. 자정에 다시 열려요.</p>}
      <div className="mt-xl flex gap-sm">
        <Button variant="secondary" block onClick={onClose}>
          닫기
        </Button>
        <Button block disabled={limitReached} onClick={play}>
          광고 보기
        </Button>
      </div>
    </Modal>
  )
}
