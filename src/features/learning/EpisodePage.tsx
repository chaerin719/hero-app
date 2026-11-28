// 03-2 영상 에피소드. 시즌 칩으로 시즌을 고르고, 회차 카드를 넘겨 회차를 고른 뒤 전체 보기(플랜별 조건) 또는 클립 보기(03-11).
// 기준: 명세 03.3 03-2(전체 제한 초과 시 안내·클립 유도, 영상 없는 회차 차단), 06.1(FREE 최초 무료 체험 1개 · SUPER 하루 1회 · PREMIUM 무제한),
// Figma node 9-1983(body 위 76px·사이 16px, 머리 왼쪽 20px·오른쪽 30px, 회차 카드 270×340 + 양옆 250×320 사이 12px, 쪽 점, 버튼 2개, 토큰 알약).
// Figma와 다른 곳: 양옆 카드는 실제 이웃 회차(첫·끝 회차면 그 쪽은 비움). Figma는 양쪽 모두 색 카드.
// '전체 보기' 뒤 문구는 플랜·이용 상태를 따른다(Figma는 FREE 첫 상태 '무료 체험 1개').

import { useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { useNavigate } from 'react-router'
import { BackButton } from '@/components/ui/BackButton'
import { Button } from '@/components/ui/Button'
import { Chip } from '@/components/ui/Chip'
import { FallbackImage } from '@/components/ui/FallbackImage'
import { EPISODES, episodeLabel, findAnime, type Episode } from '@/data/content'
import { fullAccessOf, ownedTokens, unfinishedSession, type FullAccess } from '@/domain/session'
import { formatClock } from '@/lib/format'
import { PATHS, clipsPath } from '@/lib/paths'
import { useHeroStore } from '@/lib/store'
import { PlayIcon } from './PlayerIcons'
import { TokenBadge } from '@/components/ui/TokenBadge'
import { useStartLearning } from './useStartLearning'

const FULL_LABEL: Record<FullAccess['kind'], string> = {
  freeTrial: '전체 보기 · 무료 체험 1개',
  freeTrialUsed: '전체 보기 · 무료 체험 사용함',
  superDaily: '전체 보기 · 오늘 1회',
  superDailyUsed: '전체 보기 · 오늘 1회 사용함',
  unlimited: '전체 보기 · 무제한',
}

// 손가락으로 이만큼 넘기면 옆 회차로 간다.
const SWIPE_PX = 40

// 시즌 메뉴 상태 전이:
// | 지금 상태 | 사건          | 다음 상태 |
// | closed    | 시즌 칩       | open      |
// | open      | 시즌 칩       | closed    |
// | open      | 시즌 고름     | closed (그 시즌 첫 회차로) |
type SeasonMenu = { kind: 'closed' } | { kind: 'open' }

function seasonsOf(episodes: Episode[]): number[] {
  const seasons: number[] = []
  for (const episode of episodes) {
    if (!seasons.includes(episode.season)) {
      seasons.push(episode.season)
    }
  }
  return seasons.sort()
}

export function EpisodePage() {
  const navigate = useNavigate()
  const animeId = useHeroStore((store) => store.user?.selectedAnimeId ?? '')
  const owned = useHeroStore((store) => ownedTokens(store.wallet))
  const access = useHeroStore((store) => (store.user === null ? 'freeTrial' : fullAccessOf(store).kind))
  const { request, modal } = useStartLearning()
  const animeEpisodes = EPISODES.filter((episode) => episode.animeId === animeId)
  const seasons = seasonsOf(animeEpisodes)
  const [season, setSeason] = useState(seasons[0] ?? 1)
  const [index, setIndex] = useState(0)
  const [menu, setMenu] = useState<SeasonMenu>({ kind: 'closed' })
  const swipeStartX = useRef<number | null>(null)

  const episodes = animeEpisodes.filter((episode) => episode.season === season)
  const episode = episodes[index]
  const resumable = useHeroStore((store) => {
    if (store.user === null || episode === undefined) {
      return false
    }
    return unfinishedSession(store, { contentType: 'FULL', contentId: episode.id }) !== undefined
  })

  function handleBack() {
    navigate(PATHS.learn)
  }
  function toggleMenu() {
    if (menu.kind === 'open') {
      setMenu({ kind: 'closed' })
      return
    }
    setMenu({ kind: 'open' })
  }
  function selectSeason(value: string) {
    setSeason(Number(value))
    setIndex(0)
    setMenu({ kind: 'closed' })
  }
  function showPrevious() {
    setIndex(Math.max(0, index - 1))
  }
  function showNext() {
    setIndex(Math.min(episodes.length - 1, index + 1))
  }
  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    swipeStartX.current = event.clientX
  }
  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    const startX = swipeStartX.current
    swipeStartX.current = null
    if (startX === null) {
      return
    }
    const moved = event.clientX - startX
    if (moved <= -SWIPE_PX) {
      showNext()
    }
    if (moved >= SWIPE_PX) {
      showPrevious()
    }
  }
  function startFull() {
    if (episode !== undefined) {
      request({ contentType: 'FULL', contentId: episode.id })
    }
  }
  function openClips() {
    if (episode !== undefined) {
      navigate(clipsPath(episode.id))
    }
  }

  const available = episode !== undefined && episode.videoUrl !== null
  const fullLabel = resumable ? '전체 보기 · 이어 보기' : FULL_LABEL[access]

  return (
    <div className="flex h-full flex-col items-center gap-md overflow-y-auto bg-bg-base pt-[76px] pb-md" data-screen="03-2">
      <header className="relative flex w-full items-center gap-sm pr-[30px] pl-lg">
        <BackButton onBack={handleBack} />
        <h1 className="min-w-0 flex-1 text-title-l font-bold text-text-primary">영상 학습</h1>
        <Chip value="" onSelect={toggleMenu}>
          {season}기 ▼
        </Chip>
        {menu.kind === 'open' && (
          <div className="absolute top-full right-[30px] z-10 mt-xs flex flex-col gap-2xs rounded-lg border border-border-default bg-bg-surface p-xs shadow-card">
            {seasons.map((value) => (
              <Chip key={value} selected={value === season} value={String(value)} onSelect={selectSeason}>
                {value}기
              </Chip>
            ))}
          </div>
        )}
      </header>

      <div className="relative h-[348px] w-full shrink-0 touch-pan-y overflow-hidden" onPointerDown={handlePointerDown} onPointerUp={handlePointerUp}>
        <EpisodePeek episode={episodes[index - 1]} side="previous" onSelect={showPrevious} />
        <EpisodePeek episode={episodes[index + 1]} side="next" onSelect={showNext} />
        {episode !== undefined && <EpisodeCard episode={episode} available={available} onPlay={startFull} />}
      </div>

      <div className="flex items-center gap-[6px]" aria-hidden>
        {episodes.map((item, dot) => (
          <span key={item.id} className={dot === index ? 'h-2 w-5 rounded-[4px] bg-bg-brand' : 'size-2 rounded-[4px] bg-bg-overlay'} />
        ))}
      </div>

      {episode !== undefined && (
        <div className="flex flex-col items-center whitespace-nowrap">
          <p className="text-body-l text-text-secondary">
            {findAnime(episode.animeId)?.titleKo} {episodeLabel(episode)}
          </p>
          <h2 className="text-title-l font-bold text-text-primary">「{episode.title}」</h2>
          {!available && <p className="text-body-m text-text-tertiary">준비 중인 회차예요</p>}
        </div>
      )}

      <div className="flex w-full flex-col gap-sm px-[30px]">
        <Button block disabled={!available} onClick={startFull}>
          {fullLabel}
        </Button>
        <Button variant="secondary" block disabled={!available} onClick={openClips}>
          클립 보기 · 토큰 1개
        </Button>
        {/* Figma 15:2660: 버튼 묶음 8px 아래, 오른쪽 끝에서 40px 안쪽 */}
        <TokenBadge label={`토큰 ${owned}개`} className="mt-[-4px] mr-10 self-end" />
      </div>
      {modal}
    </div>
  )
}

type CardProps = {
  episode: Episode
  available: boolean
  onPlay: () => void
}

// Figma 9:2005: 270×340, 모서리 28px, 그림자, 스크림, 왼쪽 위 EP 배지, 가운데 64px 재생 버튼, 아래 길이.
function EpisodeCard({ episode, available, onPlay }: CardProps) {
  return (
    <div className="absolute top-1 left-1/2 h-[340px] w-[270px] -translate-x-1/2 overflow-hidden rounded-[28px] shadow-card">
      <FallbackImage
        src={episode.coverImage}
        alt=""
        className="absolute inset-0 size-full object-cover"
        fallback={<span aria-hidden className="absolute inset-0 bg-gradient-to-b from-bg-accent-subtle to-bg-accent" />}
      />
      <span aria-hidden className="absolute inset-0 bg-gradient-to-b from-scrim-episode-top to-scrim-episode-bottom" />
      <span className="absolute top-md left-md flex items-center gap-xs rounded-full border border-border-accent bg-bg-accent-subtle px-md py-xs text-caption whitespace-nowrap text-text-primary">
        <span className="font-medium">EP.</span>
        <span className="font-bold">{episode.number}</span>
      </span>
      {available && (
        <button
          type="button"
          aria-label={`${episode.number}화 전체 보기`}
          onClick={onPlay}
          className="absolute top-[138px] left-[103px] flex size-16 items-center justify-center rounded-full border border-border-default bg-bg-surface"
        >
          <PlayIcon size="large" />
        </button>
      )}
      <span className="absolute top-[306px] left-[200px] text-label-m font-bold text-text-on-brand">{formatClock(episode.durationSec)}</span>
    </div>
  )
}

type PeekProps = {
  episode: Episode | undefined
  side: 'previous' | 'next'
  onSelect: () => void
}

// Figma 9:2003·9:2004: 250×320, 모서리 24px, 90% 불투명, 가운데 카드와 12px 떨어져 화면 밖으로 잘린다.
function EpisodePeek({ episode, side, onSelect }: PeekProps) {
  if (episode === undefined) {
    return null
  }
  const position = side === 'previous' ? 'left-[-196px]' : 'left-[348px]'
  const gradient = side === 'previous' ? 'from-border-strong to-peek-prev-to' : 'from-bg-accent-subtle to-bg-accent'
  return (
    <button
      type="button"
      aria-label={`${episode.number}화로 넘기기`}
      onClick={onSelect}
      className={`absolute top-[14px] h-[320px] w-[250px] overflow-hidden rounded-xl opacity-90 ${position}`}
    >
      <FallbackImage
        src={episode.coverImage}
        alt=""
        className="absolute inset-0 size-full object-cover"
        fallback={<span aria-hidden className={`absolute inset-0 bg-gradient-to-b ${gradient}`} />}
      />
    </button>
  )
}
