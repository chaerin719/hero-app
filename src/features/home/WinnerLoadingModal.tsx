// 01-6 주간 우승 로딩. 이전 주 우승 캐릭터·명언·크레딧을 보여 주고 약 2초 뒤 홈.
// 기준: 명세 03.1 01-6, 02장 재방문 흐름, D02(앱 실행 세션당 1회), E12(우승 데이터 없으면 생략), Figma node 35-2793.
// 화면은 홈 위에 겹쳐 그린다(02장: 팝업은 Modal). '앱 실행당 1회'는 저장하지 않는 모듈 변수로 센다(새로고침 = 새 실행).
// TODO(5-8): 사용자 제작 우승 이미지·크레딧.

import { useEffect, useEffectEvent } from 'react'
import { characterName } from '@/data/content'
import { WINNER_QUOTE } from '@/data/ranking'
import type { WeeklySnapshot } from '@/domain/state'
import { APP_CONFIG } from '@/lib/config'

let shownThisLaunch = false

export function hasShownWinnerThisLaunch(): boolean {
  return shownThisLaunch
}

type Props = {
  snapshot: WeeklySnapshot
  onDone: () => void
}

export function WinnerLoadingModal({ snapshot, onDone }: Props) {
  // 부모가 매초 다시 그려도 타이머가 다시 시작되지 않도록 onDone은 Effect Event로 읽는다.
  const finish = useEffectEvent(onDone)
  useEffect(function closeLater() {
    shownThisLaunch = true
    const timer = window.setTimeout(finish, APP_CONFIG.winnerLoadingMs)
    return function cancel() {
      window.clearTimeout(timer)
    }
  }, [])
  const quote = WINNER_QUOTE[snapshot.winnerCharacterId]
  return (
    <div className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-md bg-text-primary p-xl text-center text-text-on-brand" data-screen="01-6">
      <p className="text-label-m text-bg-brand-subtle">지난주 우승</p>
      <h2 className="text-display font-bold">{characterName(snapshot.winnerCharacterId)}</h2>
      {quote !== undefined && (
        <>
          <p className="font-jp text-jp-line">{quote.japanese}</p>
          <p className="text-body-m text-text-disabled">{quote.korean}</p>
        </>
      )}
    </div>
  )
}
