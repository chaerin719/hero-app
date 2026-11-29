// 07-1 마이페이지. 프로필·현재 요금제·토큰, 알림(07-2)·학습(07-3)·구독(07-4) 설정 진입.
// 기준: 명세 03.7 07-1(누적 값은 공통 store 참조), Figma node 9-3081.
// Figma와 다르게 한 곳: '고객지원(공지사항·문의하기)'·'약관 및 정보' 묶음은 명세에 화면이 없어 그리지 않는다(누르면 아무 일 없는 버튼 금지).
// 프로필 '수정'은 프로필 아래 줄(캐릭터 · 작품)을 바꾸는 07-3 학습 설정으로 간다(닉네임 변경은 명세에 없음).
// 토큰 칩은 Figma에서 x 262에 떠 있지만 제목 줄 오른쪽 끝에 붙인다.

import { useNavigate } from 'react-router'
import { FallbackImage } from '@/components/ui/FallbackImage'
import { SettingsGroup, SettingsLinkRow } from '@/components/ui/SettingsList'
import { StatBadge } from '@/components/ui/StatBadge'
import { TokenBadge } from '@/components/ui/TokenBadge'
import { characterName, findAnime, findCharacter } from '@/data/content'
import { ownedTokens } from '@/domain/session'
import { PATHS } from '@/lib/paths'
import { characterStatus, streakDays } from '@/lib/selectors'
import { useHeroStore } from '@/lib/store'
import { useNow } from '@/lib/useNow'
import { planLabel } from './PlanChangeDialog'

export function MyPage() {
  const navigate = useNavigate()
  const now = useNow()
  const state = useHeroStore()
  const user = state.user
  if (user === null) {
    return null
  }
  const character = findCharacter(user.selectedCharacterId)
  const level = characterStatus(state, user.selectedCharacterId, now).progress.level

  function open(path: string) {
    navigate(path)
  }
  function openLearningSettings() {
    navigate(PATHS.learningSettings)
  }
  function openSubscription() {
    navigate(PATHS.subscription)
  }

  const avatarFallback = <span className="size-full rounded-full bg-bg-surface-raised" />

  return (
    <div className="flex h-full flex-col gap-md overflow-y-auto bg-bg-base px-[30px] pt-[76px] pb-xl" data-screen="07-1">
      <div className="flex items-center justify-between">
        <h1 className="text-title-l font-bold text-text-primary">마이페이지</h1>
        <TokenBadge label={`토큰 ${ownedTokens(state.wallet)}개`} />
      </div>
      <div className="flex w-full flex-col gap-md rounded-xl border border-border-default bg-bg-surface p-lg shadow-card">
        {/* 글자 칸과 '수정' 사이는 8px: 16px이면 402px에서도 '고죠 사토루 · 주술회전'이 2px 모자라 잘린다. 버튼 위치는 오른쪽 끝 그대로. */}
        <div className="flex w-full items-center">
          <span className="mr-md size-[72px] shrink-0 overflow-hidden rounded-full border-2 border-border-brand">
            <FallbackImage src={character?.avatarImage ?? null} alt="" className="size-full object-cover" fallback={avatarFallback} />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-[2px] whitespace-nowrap">
            <p className="truncate text-title-m font-bold text-text-primary">{user.nickname}</p>
            <p className="truncate text-caption font-medium text-text-secondary">
              {characterName(user.selectedCharacterId)} · {findAnime(user.selectedAnimeId)?.titleKo ?? ''}
            </p>
          </div>
          <button
            type="button"
            onClick={openLearningSettings}
            className="ml-xs flex h-10 w-16 shrink-0 items-center justify-center rounded-lg border-[1.5px] border-border-brand bg-bg-surface-raised text-label-l font-bold text-text-brand"
          >
            수정
          </button>
        </div>
        <div className="flex gap-xs">
          <StatBadge tone="brand" label="연속 학습" value={`${streakDays(state, now)}일`} />
          <StatBadge tone="accentInk" label="Lv." value={String(level)} />
        </div>
      </div>
      <button
        type="button"
        onClick={openSubscription}
        className="flex w-full items-center rounded-xl bg-gradient-to-r from-membership-from to-membership-to p-md text-left text-text-on-brand"
      >
        <span className="flex min-w-0 flex-1 flex-col font-medium whitespace-nowrap">
          <span className="text-caption">멤버십 · 현재 요금제</span>
          <span className="text-title-s">{planLabel(user.planId)}</span>
        </span>
        <span className="shrink-0 text-label-m font-bold whitespace-pre">구독 관리  ›</span>
      </button>
      <SettingsGroup title="설정">
        <SettingsLinkRow label="알림 설정" value={PATHS.notifications} onSelect={open} />
        <SettingsLinkRow label="학습 설정" value={PATHS.learningSettings} onSelect={open} />
      </SettingsGroup>
    </div>
  )
}
