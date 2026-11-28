// 03-1 학습하기. 보유 토큰 확인, 영상 학습(03-2) 또는 명대사 학습(03-5) 선택.
// 기준: 명세 03.3 03-1, Figma node 9-1932(body 위 76px·좌우 30px·사이 16px, mode-card 표지 132px + info).
// 카드의 칩(에피소드별·클립별 / 명대사·단어)은 Figma처럼 담긴 내용을 보여 주는 표시이고, 카드 전체를 누르면 해당 학습으로 간다.
// 명대사 카드 표지는 선택 캐릭터의 첫 명대사(Figma: 大丈夫、僕 最強だから — 五条悟).

import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { Chip } from '@/components/ui/Chip'
import { FallbackImage } from '@/components/ui/FallbackImage'
import { featuredDialogue, findCharacter } from '@/data/content'
import { ownedTokens } from '@/domain/session'
import { PATHS } from '@/lib/paths'
import { useHeroStore } from '@/lib/store'
import { TokenBadge } from '@/components/ui/TokenBadge'

const VIDEO_COVER = '/assets/scene/jjk_beach.webp'

export function LearnPage() {
  const navigate = useNavigate()
  const wallet = useHeroStore((store) => store.wallet)
  const characterId = useHeroStore((store) => store.user?.selectedCharacterId ?? '')
  const quote = featuredDialogue(characterId)
  const speaker = findCharacter(quote?.speakerCharacterId ?? '')

  function openVideo() {
    navigate(PATHS.video)
  }
  function openScript() {
    navigate(PATHS.script)
  }

  return (
    <div className="h-full overflow-y-auto bg-bg-base px-[30px] pt-[76px] pb-xl" data-screen="03-1">
      <div className="flex items-start">
        <div className="flex flex-1 flex-col gap-2xs">
          <h1 className="text-title-l font-bold text-text-primary">학습하기</h1>
          <p className="text-body-m text-text-secondary">어떤 방식으로 배워볼까요?</p>
        </div>
        {/* Figma 15:2658: 오른쪽 끝에서 40px 안쪽, 제목과 같은 높이 */}
        <TokenBadge label={`토큰 ${ownedTokens(wallet)}개`} className="mr-10" />
      </div>

      <div className="mt-md flex flex-col gap-md">
        <ModeCard
          title="영상 학습"
          description="애니 장면을 보며 대사와 단어를 익혀요"
          chips={['에피소드별', '클립별']}
          onSelect={openVideo}
          cover={
            <>
              <FallbackImage src={VIDEO_COVER} alt="" className="absolute inset-0 size-full object-cover" fallback={<QuoteGradient />} />
              <span aria-hidden className="absolute inset-0 bg-scrim-cover" />
              <span className="relative flex size-14 items-center justify-center rounded-full border border-border-default bg-bg-surface">
                <span className="relative block size-[26px]">
                  {/* Figma 9:1952: 재생 삼각형은 26px 칸 안에서 오른쪽으로 치우친다(시각 중심). */}
                  <img src="/assets/icon/play.svg" alt="" width={16.0833} height={19.3333} className="absolute top-[3.33px] left-[6.58px]" draggable={false} />
                </span>
              </span>
            </>
          }
        />
        <ModeCard
          title="명대사 학습"
          description="캐릭터의 명대사로 문장과 단어를 익혀요"
          chips={['명대사', '단어']}
          onSelect={openScript}
          cover={
            <>
              <QuoteGradient />
              <span className="relative flex flex-col items-center gap-2xs font-jp whitespace-nowrap text-text-on-brand">
                <span className="text-jp-quote font-bold">{quote?.japanese}</span>
                <span className="text-jp-reading">— {speaker?.nameJa}</span>
              </span>
            </>
          }
        />
      </div>
    </div>
  )
}

function QuoteGradient() {
  return <span aria-hidden className="absolute inset-0 bg-gradient-to-r from-quote-from to-quote-to" />
}

type ModeCardProps = {
  title: string
  description: string
  // 첫 칩이 Figma에서 선택 모양이다.
  chips: [string, string]
  cover: ReactNode
  onSelect: () => void
}

function ModeCard({ title, description, chips, cover, onSelect }: ModeCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="flex w-full flex-col overflow-hidden rounded-xl border border-border-default bg-bg-surface text-left shadow-card"
    >
      <span className="relative flex h-[132px] w-full items-center justify-center overflow-hidden">{cover}</span>
      <span className="flex w-full flex-col gap-xs p-md">
        <span className="flex items-center justify-between text-title-m font-bold">
          <span className="text-text-primary">{title}</span>
          <span aria-hidden className="text-text-tertiary">
            ›
          </span>
        </span>
        <span className="text-body-m text-text-secondary">{description}</span>
        <span className="flex gap-xs">
          <Chip selected>{chips[0]}</Chip>
          <Chip>{chips[1]}</Chip>
        </span>
      </span>
    </button>
  )
}
