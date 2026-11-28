// 학습 시작 흐름(목록 화면 공통): 토큰 검사 → 03-8 확인 또는 03-9 부족 → 시작 → 학습 화면.
// 기준: 명세 06.2 학습 시작 트랜잭션, 02장 클립·명대사 흐름, E02(확인 중 버튼 잠금), E03.

import { useState } from 'react'
import { useNavigate } from 'react-router'
import type { ContentType } from '@/domain/state'
import { ownedTokens } from '@/domain/session'
import { sessionPath } from '@/lib/paths'
import { useHeroStore } from '@/lib/store'
import { FullLimitModal } from './FullLimitModal'
import { TokenConfirmModal } from './TokenConfirmModal'
import { TokenShortageModal } from './TokenShortageModal'

type Target = {
  contentType: ContentType
  contentId: string
}

// 시작 모달 상태 전이:
// | 지금 상태 | 사건                         | 다음 상태  |
// | none      | 클립·명대사 선택, 토큰 있음  | confirm    |
// | none      | 클립·명대사 선택, 토큰 0     | shortage   |
// | none      | 전체 영상 선택, 이용 불가    | fullLimit  |
// | confirm   | 취소                         | none       |
// | confirm   | 확인 → 시작 성공             | 학습 화면  |
// | 아무 모달 | 닫기                         | none       |
type Dialog =
  | { kind: 'none' }
  | { kind: 'confirm'; target: Target; pending: boolean }
  | { kind: 'shortage' }
  | { kind: 'fullLimit' }

export function useStartLearning() {
  const navigate = useNavigate()
  const wallet = useHeroStore((store) => store.wallet)
  const startSession = useHeroStore((store) => store.startSession)
  const [dialog, setDialog] = useState<Dialog>({ kind: 'none' })

  function begin(target: Target) {
    const result = startSession(target)
    if (result.kind === 'started' || result.kind === 'resumed') {
      navigate(sessionPath(result.sessionId))
      return
    }
    if (result.kind === 'insufficientTokens') {
      setDialog({ kind: 'shortage' })
      return
    }
    setDialog({ kind: 'fullLimit' })
  }

  function request(target: Target) {
    if (target.contentType === 'FULL') {
      begin(target)
      return
    }
    if (ownedTokens(wallet) === 0) {
      setDialog({ kind: 'shortage' })
      return
    }
    setDialog({ kind: 'confirm', target, pending: false })
  }

  function close() {
    setDialog({ kind: 'none' })
  }

  function confirm() {
    if (dialog.kind !== 'confirm' || dialog.pending) {
      return
    }
    setDialog({ ...dialog, pending: true })
    begin(dialog.target)
  }

  let modal = null
  if (dialog.kind === 'confirm') {
    modal = <TokenConfirmModal owned={ownedTokens(wallet)} pending={dialog.pending} onConfirm={confirm} onCancel={close} />
  }
  if (dialog.kind === 'shortage') {
    modal = <TokenShortageModal owned={ownedTokens(wallet)} onClose={close} />
  }
  if (dialog.kind === 'fullLimit') {
    modal = <FullLimitModal onClose={close} />
  }

  return { request, modal }
}
