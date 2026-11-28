// 03-11 클립 선택. 길이·완료 여부·필요 토큰 표시, 클립 선택 → 토큰 검사(03-8/03-9).
// 기준: 명세 03.3 03-11, Figma node 35-3545.
// TODO(5-2): 썸네일, 완료 여부 표시(원장 키로 계산).

import { Navigate, useNavigate, useParams } from 'react-router'
import { ListRow } from '@/components/ui/Card'
import { Screen } from '@/components/ui/Screen'
import { CLIPS, findEpisode } from '@/data/content'
import { PATHS } from '@/lib/paths'
import { useStartLearning } from './useStartLearning'

function formatSec(totalSec: number): string {
  const minutes = Math.floor(totalSec / 60)
  const seconds = totalSec % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

export function ClipListPage() {
  const navigate = useNavigate()
  const { episodeId = '' } = useParams()
  const episode = findEpisode(episodeId)
  const { request, modal } = useStartLearning()

  if (episode === undefined) {
    return <Navigate to={PATHS.video} replace />
  }
  const clips = CLIPS.filter((clip) => clip.episodeId === episode.id)

  function handleBack() {
    navigate(PATHS.video)
  }
  function selectClip(clipId: string) {
    request({ contentType: 'CLIP', contentId: clipId })
  }

  return (
    <Screen screenId="03-11" title={`${episode.number}화 클립`} onBack={handleBack}>
      <div className="flex flex-col gap-sm">
        {clips.map((clip) => (
          <ListRow
            key={clip.id}
            value={clip.id}
            title={clip.title}
            subtitle={`${formatSec(clip.endSec - clip.startSec)} · 토큰 1개`}
            onSelect={selectClip}
            trailing="›"
          />
        ))}
      </div>
      {modal}
    </Screen>
  )
}
