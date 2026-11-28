// 01-1 시작 화면. 시작 → 01-2 애니 선택. 기존 사용자는 app/AppShell이 홈으로 보낸다.
// 기준: 명세 03.1 01-1, Figma node 9-1666(가운데 로고, 아래 Primary 버튼 — 좌우 30px·아래 64px).
// Figma 로고 자리는 '서비스 로고' 글자뿐이라 서비스 이름을 같은 글자 스타일(Title/L)로 둔다.
// TODO(고객 자료): 로고 파일을 받으면 교체.

import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/Button'
import { PATHS } from '@/lib/paths'

export function StartPage() {
  const navigate = useNavigate()
  function handleStart() {
    navigate(PATHS.anime)
  }
  return (
    <div className="flex h-full flex-col bg-bg-base" data-screen="01-1">
      <div className="flex flex-1 items-center justify-center">
        <h1 className="text-title-l font-bold text-text-primary">영웅</h1>
      </div>
      <div className="px-[30px] pb-16">
        <Button block onClick={handleStart}>
          시작하기
        </Button>
      </div>
    </div>
  )
}
