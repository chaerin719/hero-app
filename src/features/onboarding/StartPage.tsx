// 01-1 시작 화면. 시작 → 01-2 애니 선택. 기존 사용자는 app/AppShell이 홈으로 보낸다.
// 기준: 명세 03.1 01-1, Figma node 9-1666.
// TODO(5-1): Figma 디자인(로고·배경) 반영.

import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/Button'
import { PATHS } from '@/lib/paths'

export function StartPage() {
  const navigate = useNavigate()
  function handleStart() {
    navigate(PATHS.anime)
  }
  return (
    <div className="flex h-full flex-col justify-between bg-bg-brand p-xl text-text-on-brand" data-screen="01-1">
      <div className="pt-24">
        <p className="text-body-l">애니 캐릭터와 배우는 일본어</p>
        <h1 className="mt-xs text-display font-bold">영웅</h1>
      </div>
      <Button variant="secondary" block onClick={handleStart}>
        시작하기
      </Button>
    </div>
  )
}
