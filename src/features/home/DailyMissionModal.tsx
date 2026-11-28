// 02-2 데일리 미션. 오늘 호감도와 미션 3개(랜덤 2 + 오늘의 복습 1)의 진행도.
// 기준: 명세 03.2 02-2, 05.3, D05·D10, Figma node 35-3200. 랜덤 미션은 발표용 고정(D5).
// TODO(5-3): 미션 상태(RootState.missions)·진행도·자동 지급. 지금은 고정 목록과 0 진행도.

import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'

const FIXED_MISSIONS = [
  { id: 'clip_1', title: '클립 1개 완료', target: 1 },
  { id: 'script_2', title: '명대사 2개 완료', target: 2 },
  { id: 'review', title: '오늘의 복습 완료', target: 1 },
]

type Props = {
  todayAffinity: number
  onClose: () => void
}

export function DailyMissionModal({ todayAffinity, onClose }: Props) {
  return (
    <Modal screenId="02-2" title="데일리 미션" onDismiss={onClose}>
      <p className="text-body-m text-text-tertiary">오늘 얻은 호감도 {todayAffinity}°</p>
      <ul className="mt-md flex flex-col gap-xs">
        {FIXED_MISSIONS.map((mission) => (
          <li key={mission.id} className="flex items-center justify-between rounded-lg bg-bg-surface-raised p-sm">
            <span className="text-body-l">{mission.title}</span>
            <span className="text-label-m text-text-brand">0 / {mission.target} · +30°</span>
          </li>
        ))}
      </ul>
      <Button block className="mt-xl" onClick={onClose}>
        닫기
      </Button>
    </Modal>
  )
}
