// 하단 탭 5개(홈/학습하기/복습하기/랭킹/마이페이지)와 탭 안 화면. 채팅은 탭이 아니라 홈 버튼으로 진입.
// 기준: 명세 02장 IA, 04장 탭(순서 고정, 선택 표시 동기화), Figma 02-1 하단 탭.
// TODO(5-1): Figma 탭 아이콘.

import { NavLink, Outlet } from 'react-router'
import { PATHS } from '@/lib/paths'

const TABS = [
  { path: PATHS.home, label: '홈', icon: '⌂' },
  { path: PATHS.learn, label: '학습하기', icon: '📖' },
  { path: PATHS.review, label: '복습하기', icon: '↻' },
  { path: PATHS.ranking, label: '랭킹', icon: '🏆' },
  { path: PATHS.mypage, label: '마이페이지', icon: '👤' },
]

function tabClass({ isActive }: { isActive: boolean }): string {
  const color = isActive ? 'text-text-brand font-bold' : 'text-text-tertiary'
  return `flex min-h-14 flex-1 flex-col items-center justify-center gap-2xs text-caption ${color}`
}

export function TabLayout() {
  return (
    <div className="flex h-full flex-col">
      <main className="min-h-0 flex-1">
        <Outlet />
      </main>
      <nav aria-label="하단 탭" className="flex shrink-0 border-t border-border-default bg-bg-surface pb-[env(safe-area-inset-bottom)]">
        {TABS.map((tab) => (
          <NavLink key={tab.path} to={tab.path} className={tabClass}>
            <span aria-hidden>{tab.icon}</span>
            {tab.label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
