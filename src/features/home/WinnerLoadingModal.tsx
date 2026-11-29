// 01-6 주간 우승 로딩. 지난주 우승 캐릭터·사용자 제작 우승 그림·명언·크레딧을 보여 주고 약 2초 뒤 홈.
// 기준: 명세 03.1 01-6, 02장 재방문 흐름, D02(앱 실행 세션당 1회, 크레딧 유지), E12(우승 데이터 없으면 생략), Figma node 35-2793.
// 화면은 홈 위에 겹쳐 그린다(02장: 팝업은 Modal). '앱 실행당 1회'는 저장하지 않는 모듈 변수로 센다(새로고침 = 새 실행).
// 그림이 없거나 못 불러오면 우승 라운지 배경(35:2794) 위에 글자만 보인다(01-6 '에셋 실패 시 텍스트 대체').
// Figma와 다른 곳: '이번 주 1위' → '지난주 1위'(마감한 주의 우승을 다음 일주일 동안 보여 준다, 07.1).
// 진행 막대는 노출 시간(APP_CONFIG.winnerLoadingMs) 동안 0 → 100%로 찬다(Figma는 그 중간 장면).

import { useEffect, useEffectEvent, useState } from 'react'
import { FallbackImage } from '@/components/ui/FallbackImage'
import { characterName } from '@/data/content'
import { WINNER_BACKGROUND, winnerShowcaseOf } from '@/data/ranking'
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

type Progress = { kind: 'start' } | { kind: 'filling' }

export function WinnerLoadingModal({ snapshot, onDone }: Props) {
  const [progress, setProgress] = useState<Progress>({ kind: 'start' })
  // 부모가 매초 다시 그려도 타이머가 다시 시작되지 않도록 onDone은 Effect Event로 읽는다.
  const finish = useEffectEvent(onDone)
  useEffect(function closeLater() {
    shownThisLaunch = true
    // 진행 막대 상태 전이: start(0%) → 다음 그리기에서 filling(100%, 노출 시간 동안 CSS 전환).
    const frame = window.requestAnimationFrame(startFilling)
    const timer = window.setTimeout(finish, APP_CONFIG.winnerLoadingMs)
    return function cancel() {
      window.cancelAnimationFrame(frame)
      window.clearTimeout(timer)
    }
  }, [])
  function startFilling() {
    setProgress({ kind: 'filling' })
  }

  const showcase = winnerShowcaseOf(snapshot.winnerCharacterId)
  const fillWidth = progress.kind === 'filling' ? '100%' : '0%'
  return (
    <div className="absolute inset-0 z-50 overflow-hidden bg-bg-base text-text-on-brand" data-screen="01-6">
      <img src={WINNER_BACKGROUND} alt="" className="absolute inset-0 size-full object-cover" />
      <FallbackImage
        src={showcase.image}
        alt={`${characterName(snapshot.winnerCharacterId)} 우승 그림`}
        className="absolute inset-0 size-full object-cover"
        fallback={null}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-scrim-winner-top to-scrim-winner-bottom" />
      <div className="absolute inset-x-0 bottom-[150px] flex flex-col items-center gap-lg text-center">
        <h2 className="text-title-l font-bold whitespace-nowrap">
          지난주 1위
          <br />
          {characterName(snapshot.winnerCharacterId)}
        </h2>
        <div className="h-[6px] w-[220px] overflow-hidden rounded-[3px] bg-winner-track" role="progressbar" aria-label="홈으로 이동 중">
          <div className="h-full bg-bg-brand transition-[width] ease-linear" style={{ width: fillWidth, transitionDuration: `${APP_CONFIG.winnerLoadingMs}ms` }} />
        </div>
        {showcase.quote !== null && <p className="text-caption font-medium whitespace-nowrap">「{showcase.quote}」</p>}
      </div>
      {showcase.credit !== null && (
        <p className="absolute inset-x-0 top-[733px] text-center text-caption font-medium whitespace-nowrap text-winner-credit">{showcase.credit}</p>
      )}
    </div>
  )
}
