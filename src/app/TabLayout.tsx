// 하단 탭 5개(홈/학습하기/복습하기/랭킹/마이페이지)와 탭 안 화면. 채팅은 탭이 아니라 홈 버튼으로 진입.
// 기준: 명세 02장 IA, 04장 탭(순서 고정, 선택 표시 동기화), Figma 02-1 Tab Bar(V2) 35:3177 — 항목 80px, 위 8px·아래 24px.
// 탭 막대는 홈 배경(화면 틀 전체에 깔림) 위에 그려지도록 z-10을 둔다.

import { NavLink, Outlet } from 'react-router'
import { MaskIcon } from '@/components/ui/MaskIcon'
import { PATHS } from '@/lib/paths'

const TABS = [
  { path: PATHS.home, label: '홈', icon: '/assets/icon/tab_home.svg', width: 20, height: 21 },
  { path: PATHS.learn, label: '학습하기', icon: '/assets/icon/tab_learn.svg', width: 22, height: 18 },
  { path: PATHS.review, label: '복습하기', icon: '/assets/icon/tab_review.svg', width: 20, height: 20 },
  { path: PATHS.ranking, label: '랭킹', icon: '/assets/icon/tab_ranking.svg', width: 18, height: 19 },
  { path: PATHS.mypage, label: '마이페이지', icon: '/assets/icon/tab_mypage.svg', width: 18, height: 20 },
]

function tabClass({ isActive }: { isActive: boolean }): string {
  const color = isActive ? 'font-bold text-text-brand' : 'font-medium text-text-tertiary'
  return `flex w-20 min-w-0 flex-col items-center justify-center gap-2xs px-2xs py-xs text-caption whitespace-nowrap ${color}`
}

export function TabLayout() {
  return (
    <div className="flex h-full flex-col">
      <main className="min-h-0 flex-1">
        <Outlet />
      </main>
      <nav
        aria-label="하단 탭"
        className="relative z-10 flex shrink-0 justify-center border-t border-border-default bg-bg-surface pt-xs pb-[max(var(--spacing-xl),env(safe-area-inset-bottom))]"
      >
        {TABS.map((tab) => (
          <NavLink key={tab.path} to={tab.path} className={tabClass}>
            <span className="flex size-6 items-center justify-center">
              <MaskIcon src={tab.icon} width={tab.width} height={tab.height} />
            </span>
            {tab.label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
