// 03-2 영상 에피소드. 시즌/회차, 전체 보기(플랜별 조건) 또는 클립 보기(03-11).
// 기준: 명세 03.3 03-2, 06.1(FREE 최초 무료 체험 1개), Figma node 9-1983. 영상 없는 회차는 막는다.

import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Screen } from '@/components/ui/Screen'
import { EPISODES, type Episode } from '@/data/content'
import { PATHS, clipsPath } from '@/lib/paths'
import { useStartLearning } from './useStartLearning'

type RowProps = {
  episode: Episode
  onFull: (episodeId: string) => void
  onClips: (episodeId: string) => void
}

function EpisodeRow({ episode, onFull, onClips }: RowProps) {
  const available = episode.videoUrl !== null
  function handleFull() {
    onFull(episode.id)
  }
  function handleClips() {
    onClips(episode.id)
  }
  return (
    <Card className={available ? '' : 'opacity-50'}>
      <p className="text-label-l font-bold">
        시즌 {episode.season} · {episode.number}화 {episode.title}
      </p>
      {!available && <p className="text-body-m text-text-tertiary">준비 중인 회차예요</p>}
      <div className="mt-sm flex gap-sm">
        <Button variant="secondary" block disabled={!available} onClick={handleClips}>
          클립 보기
        </Button>
        <Button block disabled={!available} onClick={handleFull}>
          전체 보기
        </Button>
      </div>
    </Card>
  )
}

export function EpisodePage() {
  const navigate = useNavigate()
  const { request, modal } = useStartLearning()

  function handleBack() {
    navigate(PATHS.learn)
  }
  function startFull(episodeId: string) {
    request({ contentType: 'FULL', contentId: episodeId })
  }
  function openClips(episodeId: string) {
    navigate(clipsPath(episodeId))
  }

  return (
    <Screen screenId="03-2" title="영상 학습" onBack={handleBack}>
      <div className="flex flex-col gap-sm">
        {EPISODES.map((episode) => (
          <EpisodeRow key={episode.id} episode={episode} onFull={startFull} onClips={openClips} />
        ))}
      </div>
      {modal}
    </Screen>
  )
}
