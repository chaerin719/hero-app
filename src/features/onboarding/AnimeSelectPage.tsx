// 01-2 애니 선택. 작품 카드 선택 → 다음(01-3). 미선택이면 다음 비활성(E01), 출시 예정 작품은 고를 수 없다.
// 기준: 명세 03.1 01-2, Figma node 9-1684(첫 단계라 '이전' 비활성). 선택 값은 주소(?anime=)로 넘겨 새로고침에도 유지한다.

import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { ImageSelectCard } from '@/components/ui/ImageSelectCard'
import { StepScreen } from '@/components/ui/StepScreen'
import { ANIME, findAnime } from '@/data/content'
import { PATHS } from '@/lib/paths'

export function AnimeSelectPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  // 01-3에서 '이전'으로 돌아오면 고른 작품을 그대로 보여 준다.
  const returned = findAnime(params.get('anime') ?? '')
  const [animeId, setAnimeId] = useState<string | null>(returned?.active === true ? returned.id : null)

  function handleNext() {
    if (animeId === null) {
      return
    }
    navigate(`${PATHS.character}?anime=${animeId}`)
  }

  return (
    <StepScreen
      screenId="01-2"
      step={1}
      stepCount={3}
      title="애니를 선택해 주세요"
      subtitle="배우고 싶은 애니의 세계관으로 입장해요"
      gap={28}
      nextLabel="다음"
      nextDisabled={animeId === null}
      onNext={handleNext}
    >
      <div className="flex flex-col gap-md">
        {ANIME.map((anime) => (
          <ImageSelectCard
            key={anime.id}
            layout="row"
            value={anime.id}
            title={anime.titleKo}
            subtitle={anime.titleJa}
            image={anime.coverImage}
            selected={animeId === anime.id}
            available={anime.active}
            onSelect={setAnimeId}
          />
        ))}
      </div>
    </StepScreen>
  )
}
