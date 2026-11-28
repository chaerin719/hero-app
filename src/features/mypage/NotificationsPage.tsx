// 07-2 알림 설정. 토글 상태 저장·복원(OS 푸시 미연동, 실제 알림 전송 약속 금지).
// 기준: 명세 03.7 07-2, Figma node 9-3132.
// TODO(5-6): Figma 토글 항목 이름과 맞춤.

import { useNavigate } from 'react-router'
import { Screen } from '@/components/ui/Screen'
import { Toggle } from '@/components/ui/Toggle'
import { PATHS } from '@/lib/paths'
import { useHeroStore } from '@/lib/store'

const ITEMS = [
  { key: 'study', label: '학습 알림' },
  { key: 'ranking', label: '랭킹 마감 알림' },
  { key: 'event', label: '이벤트 알림' },
]

type ItemProps = {
  itemKey: string
  label: string
  checked: boolean
  onChange: (key: string, value: boolean) => void
}

function NotificationItem({ itemKey, label, checked, onChange }: ItemProps) {
  function handleChange(value: boolean) {
    onChange(itemKey, value)
  }
  return <Toggle label={label} checked={checked} onChange={handleChange} />
}

export function NotificationsPage() {
  const navigate = useNavigate()
  const notifications = useHeroStore((store) => store.settings.notifications)
  const setNotification = useHeroStore((store) => store.setNotification)

  function handleBack() {
    navigate(PATHS.mypage)
  }

  return (
    <Screen screenId="07-2" title="알림 설정" onBack={handleBack}>
      <div className="flex flex-col gap-sm">
        {ITEMS.map((item) => (
          <NotificationItem key={item.key} itemKey={item.key} label={item.label} checked={notifications[item.key] ?? false} onChange={setNotification} />
        ))}
      </div>
    </Screen>
  )
}
