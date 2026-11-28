// 03-11 클립 선택. 썸네일·길이·완료 여부·필요 토큰·보상 표시, 클립 선택 → 토큰 검사(03-8/03-9).
// 기준: 명세 03.3 03-11(재생 불가 클립 비활성, 토큰 0이면 03-9), E06(완료 이력), Figma node 35-3545
// (top-bar 아래 body 위아래 12px·좌우 30px·사이 16px, 클립 행 p 12px·사이 12px·썸네일 112×82).
// Figma와 다른 곳: 아래 '클립 및 재생 시간은 시연용 예시' 문구는 넣지 않는다(청중에게 보이는 데모 표시 금지, plan.md 1절).
// 완료한 클립은 보상 표시 없이 '토큰 1개'만 쓴다(재학습은 0°, D03). Figma는 완료 행에도 '+10°'.

import { Navigate, useNavigate, useParams } from 'react-router'
import { FallbackImage } from '@/components/ui/FallbackImage'
import { Screen } from '@/components/ui/Screen'
import { clipsOf, episodeLabel, findAnime, findEpisode, type Clip } from '@/data/content'
import { isContentCompleted, ownedTokens } from '@/domain/session'
import { formatClock } from '@/lib/format'
import { PATHS } from '@/lib/paths'
import { useHeroStore } from '@/lib/store'
import { TokenBadge } from '@/components/ui/TokenBadge'
import { useStartLearning } from './useStartLearning'

export function ClipListPage() {
  const navigate = useNavigate()
  const { episodeId = '' } = useParams()
  const episode = findEpisode(episodeId)
  const owned = useHeroStore((store) => ownedTokens(store.wallet))
  const state = useHeroStore()
  const { request, modal } = useStartLearning()

  if (episode === undefined) {
    return <Navigate to={PATHS.video} replace />
  }
  const clips = clipsOf(episode.id)
  const playable = episode.videoUrl !== null
  const characterId = state.user?.selectedCharacterId ?? ''

  function handleBack() {
    navigate(PATHS.video)
  }
  function selectClip(clipId: string) {
    request({ contentType: 'CLIP', contentId: clipId })
  }

  return (
    <Screen screenId="03-11" title="클립 영상 학습" onBack={handleBack}>
      <div className="flex flex-col gap-md pt-xs">
        <div className="flex items-center gap-xs leading-normal">
          <div className="flex min-w-0 flex-1 flex-col gap-2xs">
            <p className="text-[18px] font-bold text-text-primary">
              {findAnime(episode.animeId)?.titleKo} {episodeLabel(episode)}
            </p>
            <p className="text-[13px] text-text-secondary">클립 {clips.length}개 · 학습할 장면을 선택하세요</p>
          </div>
          <TokenBadge label={`토큰 ${owned}개`} />
        </div>
        {clips.length === 0 && <p className="text-body-m text-text-tertiary">이 회차의 클립을 준비 중이에요.</p>}
        <div className="flex flex-col gap-sm">
          {clips.map((clip) => (
            <ClipRow
              key={clip.id}
              clip={clip}
              playable={playable}
              completed={isContentCompleted(state, characterId, 'CLIP', clip.id)}
              onSelect={selectClip}
            />
          ))}
        </div>
      </div>
      {modal}
    </Screen>
  )
}

type RowProps = {
  clip: Clip
  playable: boolean
  completed: boolean
  onSelect: (clipId: string) => void
}

function ClipRow({ clip, playable, completed, onSelect }: RowProps) {
  function handleClick() {
    onSelect(clip.id)
  }
  const fallback = <span aria-hidden className="block h-[82px] w-28 shrink-0 rounded-[10px] bg-gradient-to-r from-quote-from to-quote-to" />
  return (
    <button
      type="button"
      disabled={!playable}
      onClick={handleClick}
      className="flex w-full items-center gap-sm rounded-lg bg-bg-surface p-sm text-left leading-normal disabled:opacity-50"
    >
      <FallbackImage src={clip.thumbnailImage} alt="" className="h-[82px] w-28 shrink-0 rounded-[10px] object-cover" fallback={fallback} />
      <span className="flex min-w-0 flex-1 flex-col gap-2xs">
        <span className="text-[15px] font-bold text-text-primary">{clip.title}</span>
        <span className="flex gap-xs text-[12px] whitespace-nowrap">
          <span className="text-text-secondary">{formatClock(clip.endSec - clip.startSec)}</span>
          {completed ? <span className="font-medium text-text-brand">학습 완료</span> : <span className="font-medium text-text-secondary">미학습</span>}
        </span>
        <span className="text-[12px] font-medium text-text-brand">{completed ? '토큰 1개' : '토큰 1개 · +10°'}</span>
      </span>
      <span aria-hidden className="text-[22px] font-bold text-text-secondary">
        ›
      </span>
    </button>
  )
}
