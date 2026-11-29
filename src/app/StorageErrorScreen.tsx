// E14 저장값 읽기 실패 안내: 기록을 지우지 않았음을 알리고, 다시 시도 또는 사용자가 고른 초기화만 한다.
// 기준: 명세 08장 E14(불가 시 안내 및 명시적 초기화, 자동 삭제 금지), Q31, 04장 공통 상태(error). Figma에 화면이 없어 01-1 틀(가운데 글, 아래 버튼)을 따른다.
// 초기화는 두 번 누르게 한다(첫 누름 = 확인 문구로 바뀜): 되돌릴 수 없는 삭제라서.

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { resetStoredState, retryStoredState } from '@/lib/store'

// 화면 상태 전이:
// | 지금 상태  | 사건              | 다음 상태                    |
// | idle       | '기록 지우고 처음부터' | confirming                |
// | confirming | '지우고 시작하기'  | (저장값 지움 → 01-1 시작 화면) |
// | confirming | '취소'            | idle                         |
type Step = { kind: 'idle' } | { kind: 'confirming' }

export function StorageErrorScreen() {
  const [step, setStep] = useState<Step>({ kind: 'idle' })
  function askReset() {
    setStep({ kind: 'confirming' })
  }
  function cancelReset() {
    setStep({ kind: 'idle' })
  }
  const description =
    step.kind === 'confirming'
      ? '지우면 호감도·저장한 표현·대화 기록을 되돌릴 수 없어요.'
      : '이 브라우저에 저장된 기록을 읽을 수 없어요. 기록은 지우지 않았어요.'
  return (
    <div className="flex h-full flex-col bg-bg-base" data-screen="E14" role="alert">
      <div className="flex flex-1 flex-col items-center justify-center gap-xs px-[30px] text-center">
        <h1 className="text-title-m font-bold text-text-primary">학습 기록을 불러오지 못했어요</h1>
        <p className="text-body-m text-text-secondary">{description}</p>
      </div>
      <div className="flex flex-col gap-sm px-[30px] pb-16">
        {step.kind === 'idle' ? (
          <>
            <Button block onClick={retryStoredState}>
              다시 시도
            </Button>
            <Button block variant="ghost" onClick={askReset}>
              기록 지우고 처음부터
            </Button>
          </>
        ) : (
          <>
            <Button block onClick={resetStoredState}>
              지우고 시작하기
            </Button>
            <Button block variant="secondary" onClick={cancelReset}>
              취소
            </Button>
          </>
        )}
      </div>
    </div>
  )
}
