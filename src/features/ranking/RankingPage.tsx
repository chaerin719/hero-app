// 05-1 랭킹. 주간 캐릭터 합산 호감도(더미 + 내 점수 분리 합산), 마감 카운트다운, 나의 기여도(05-2) 진입.
// 기준: 명세 03.5 05-1, 07.1(카운트다운은 KST 다음 월요일 00:00까지), D12(동점), Figma node 9-2681.
// 머리는 탭 첫 화면(07-1과 같이 위 76px 제목 묶음, 뒤로 없음). 순위 행은 CharacterRankingList(05-3과 공용).

import { useNavigate } from 'react-router'
import { FallbackImage } from '@/components/ui/FallbackImage'
import { StatBadge } from '@/components/ui/StatBadge'
import { findCharacter } from '@/data/content'
import { nextKstWeekStartMs } from '@/domain/time'
import { formatDeadline, formatGain } from '@/lib/format'
import { PATHS } from '@/lib/paths'
import { myContribution, weeklyCharacterRanking } from '@/lib/selectors'
import { useHeroStore } from '@/lib/store'
import { useNow } from '@/lib/useNow'
import { CharacterRankingList } from './CharacterRankingList'

export function RankingPage() {
  const navigate = useNavigate()
  const now = useNow()
  const state = useHeroStore()
  const user = state.user
  if (user === null) {
    return null
  }
  const characterId = user.selectedCharacterId
  const character = findCharacter(characterId)
  const ranked = weeklyCharacterRanking(state, now)
  const mine = myContribution(state, characterId, now)
  const myLine = mine.score > 0 ? `이번 주 ${formatGain(mine.score)}° · 상위 ${mine.topPercent}%` : '이번 주 0° · 학습하면 순위에 올라요'

  function openContribution() {
    navigate(PATHS.contribution)
  }

  return (
    <div className="flex h-full flex-col gap-sm overflow-y-auto bg-bg-base px-[30px] pt-[76px] pb-xl" data-screen="05-1">
      <header className="flex items-center justify-between whitespace-nowrap">
        <div className="flex flex-col gap-[2px]">
          <h1 className="text-title-l font-bold text-text-primary">랭킹</h1>
          <p className="text-[12px] leading-[22px] text-text-secondary" aria-live="polite">
            주간 호감도 · 마감 {formatDeadline(nextKstWeekStartMs(now) - now)}
          </p>
        </div>
        <StatBadge label="나의 주간" value={`${formatGain(mine.score)}°`} tone="accentInk" />
      </header>

      <button
        type="button"
        onClick={openContribution}
        className="flex w-full shrink-0 items-center gap-md rounded-xl bg-gradient-to-r from-contribution-from to-contribution-to p-md text-left text-text-on-brand"
      >
        <span className="size-12 shrink-0 overflow-hidden rounded-full border border-border-default">
          <FallbackImage src={character?.avatarImage ?? null} alt="" className="size-full object-cover" fallback={null} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-label-m font-bold whitespace-nowrap">나의 기여도 · {character?.nameKo ?? ''}</span>
          {/* 402px에선 한 줄(Figma), 좁은 화면에선 줄을 바꾼다(Q32). */}
          <span className="text-body-l">{myLine}</span>
        </span>
        <span className="text-title-m font-bold" aria-hidden="true">
          ›
        </span>
      </button>

      <CharacterRankingList ranked={ranked} myCharacterId={characterId} gapClass="gap-sm" />
    </div>
  )
}
