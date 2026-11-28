// 학습 세션 화면: 세션 유형에 따라 영상(03-3·03-4) 또는 명대사 상세(03-6)를 그린다.
// 기준: 명세 09.4(/learn/session/:sessionId = 영상·명대사 상세), 06.2.
// 완료는 completeSession 한 곳에서 처리하고 03-10으로 보낸다. 보상 표시값은 이동 상태로 넘긴다.

import { Navigate, useNavigate, useParams } from 'react-router'
import { findClip } from '@/data/content'
import { findSession } from '@/domain/session'
import { PATHS, clipsPath, resultPath } from '@/lib/paths'
import { useHeroStore } from '@/lib/store'
import { ScriptDetail } from './ScriptDetail'
import { VideoSession } from './VideoSession'

// rewardAmount = 콘텐츠 기본 보상, missionAmount = 이 완료로 달성한 데일리 미션 보상 합(05.3).
export type ResultState = {
  rewardAmount: number
  missionAmount: number
}

export function SessionPage() {
  const navigate = useNavigate()
  const { sessionId = '' } = useParams()
  const session = useHeroStore((store) => findSession(store, sessionId))
  const completeSession = useHeroStore((store) => store.completeSession)

  if (session === undefined) {
    return <Navigate to={PATHS.learn} replace />
  }

  function complete() {
    const result = completeSession(sessionId)
    let rewardAmount = 0
    let missionAmount = 0
    if (result.kind === 'completed') {
      rewardAmount = result.grant.amount
      for (const mission of result.missions) {
        missionAmount += mission.amount
      }
    }
    const state: ResultState = { rewardAmount, missionAmount }
    navigate(resultPath(sessionId), { replace: true, state })
  }

  // 완료 없이 나가면 보상 없이 고른 목록으로(E05 — 세션은 남아 이어하기가 된다).
  // 명대사는 완료 버튼으로만 완료한다(D03). 영상은 완료 규칙(watch90)을 못 채웠을 때만 여기로 온다.
  function leave() {
    if (session?.contentType === 'SCRIPT') {
      navigate(PATHS.script)
      return
    }
    const clip = session?.contentType === 'CLIP' ? findClip(session.contentId) : undefined
    if (clip !== undefined) {
      navigate(clipsPath(clip.episodeId))
      return
    }
    navigate(PATHS.video)
  }

  if (session.contentType === 'SCRIPT') {
    return <ScriptDetail dialogueId={session.contentId} onComplete={complete} onExit={leave} />
  }
  return <VideoSession contentType={session.contentType} contentId={session.contentId} onComplete={complete} onLeave={leave} />
}
