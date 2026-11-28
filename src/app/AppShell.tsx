// 앱 바깥 틀: 402×874 모바일 화면 틀, 온보딩 여부에 따른 이동, 1초 기간 동기화, 전역 모달(05-3).
// 기준: 명세 04장 레이아웃(402×874, 작은 폭에서 가로 스크롤 없음), 02장 신규/재방문 흐름,
// architecture-decisions C2(모든 액션 직전 + 열린 화면 1초 tick, 포커스 복귀), D3(첫 사용자 입력부터 시계 흐름).

import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { WeeklyResultModal } from '@/features/ranking/WeeklyResultModal'
import { PATHS } from '@/lib/paths'
import { useHeroStore } from '@/lib/store'

// 온보딩 전용 경로: 사용자가 있으면 홈으로 보낸다. 닉네임(01-4)은 입장 중(01-5) 상태를 스스로 처리한다.
const ONBOARDING_ENTRY: string[] = [PATHS.start, PATHS.anime, PATHS.character]

const NO_USER_ALLOWED: string[] = [...ONBOARDING_ENTRY, PATHS.nickname]

const PREPARE_PREFIX = '/__prepare/'

function useClockAndPeriods() {
  const sync = useHeroStore((store) => store.sync)
  const noteUserInput = useHeroStore((store) => store.noteUserInput)

  useEffect(
    function tickPeriods() {
      sync()
      const timer = window.setInterval(sync, 1000)
      window.addEventListener('focus', sync)
      return function stop() {
        window.clearInterval(timer)
        window.removeEventListener('focus', sync)
      }
    },
    [sync],
  )

  useEffect(
    function startClockOnFirstInput() {
      window.addEventListener('pointerdown', noteUserInput, true)
      window.addEventListener('keydown', noteUserInput, true)
      return function stop() {
        window.removeEventListener('pointerdown', noteUserInput, true)
        window.removeEventListener('keydown', noteUserInput, true)
      }
    },
    [noteUserInput],
  )
}

export function AppShell() {
  const location = useLocation()
  const hasUser = useHeroStore((store) => store.user !== null)
  useClockAndPeriods()

  const path = location.pathname
  const preparing = path.startsWith(PREPARE_PREFIX)
  if (!preparing && hasUser && ONBOARDING_ENTRY.includes(path)) {
    return <Navigate to={PATHS.home} replace />
  }
  if (!preparing && !hasUser && !NO_USER_ALLOWED.includes(path)) {
    return <Navigate to={PATHS.start} replace />
  }

  return (
    <div className="flex h-full items-center justify-center">
      <div className="relative h-full max-h-[874px] w-full max-w-[402px] overflow-hidden bg-bg-base">
        <Outlet />
        <WeeklyResultModal />
      </div>
    </div>
  )
}
