// 링크 없는 준비 경로 /__prepare/:id. 발표 전 Chrome 프로필마다 1회 열어 준비 상태 A~D를 적용하고 홈으로 간다.
// 기준: design/plan.md 3절 준비 상태, architecture-decisions D1·D2(앱 안에 시연 메뉴·링크 없음).

import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router'
import { isPreparedId } from '@/data/prepared'
import { PATHS } from '@/lib/paths'
import { useHeroStore } from '@/lib/store'

export function PreparePage() {
  const navigate = useNavigate()
  const { id = '' } = useParams()
  const applyPrepared = useHeroStore((store) => store.applyPrepared)

  useEffect(
    function applyOnce() {
      if (isPreparedId(id)) {
        applyPrepared(id)
        navigate(PATHS.home, { replace: true })
        return
      }
      navigate(PATHS.start, { replace: true })
    },
    [id, applyPrepared, navigate],
  )

  return null
}
