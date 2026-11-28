// 07-2 알림 설정. 리마인드 반복·시간과 켜기/끄기 항목을 저장·복원한다(OS 푸시 미연동, 실제 알림은 보내지 않음).
// 기준: 명세 03.7 07-2(토글 상태 저장 및 복원, 실제 알림 전송 약속 금지), Figma node 9-3132.
// '학습 리마인드'·'알림 시간' 행은 Figma에 고르는 화면이 없어 아래쪽 선택 패널로 고른다.

import { useState } from 'react'
import { useNavigate } from 'react-router'
import { OptionSheet, type SheetOption } from '@/components/ui/OptionSheet'
import { Screen } from '@/components/ui/Screen'
import { SettingsGroup, SettingsLinkRow, SettingsSwitchRow } from '@/components/ui/SettingsList'
import { notificationEnabled, type ReminderRepeat } from '@/domain/state'
import { PATHS } from '@/lib/paths'
import { useHeroStore } from '@/lib/store'

const REPEAT_OPTIONS: { value: ReminderRepeat; label: string }[] = [
  { value: 'daily', label: '매일' },
  { value: 'weekdays', label: '평일' },
  { value: 'off', label: '끄기' },
]

const TIME_OPTIONS: SheetOption[] = [
  { value: '08:00', label: '08:00' },
  { value: '12:00', label: '12:00' },
  { value: '18:00', label: '18:00' },
  { value: '20:00', label: '20:00' },
  { value: '22:00', label: '22:00' },
]

function isReminderRepeat(value: string): value is ReminderRepeat {
  return REPEAT_OPTIONS.some((option) => option.value === value)
}

function repeatLabel(repeat: ReminderRepeat): string {
  return REPEAT_OPTIONS.find((option) => option.value === repeat)?.label ?? ''
}

type Sheet = { kind: 'none' } | { kind: 'repeat' } | { kind: 'time' }

export function NotificationsPage() {
  const navigate = useNavigate()
  const settings = useHeroStore((store) => store.settings)
  const setNotification = useHeroStore((store) => store.setNotification)
  const setReminder = useHeroStore((store) => store.setReminder)
  // 선택 패널 상태:
  // | 지금 상태 | 사건                     | 다음 상태       |
  // | none      | 리마인드·시간 행 누름    | repeat · time   |
  // | repeat    | 반복 고름·딤             | none            |
  // | time      | 시간 고름·딤             | none            |
  const [sheet, setSheet] = useState<Sheet>({ kind: 'none' })

  function handleBack() {
    navigate(PATHS.mypage)
  }
  function openRepeat() {
    setSheet({ kind: 'repeat' })
  }
  function openTime() {
    setSheet({ kind: 'time' })
  }
  function close() {
    setSheet({ kind: 'none' })
  }
  function chooseRepeat(value: string) {
    close()
    if (isReminderRepeat(value)) {
      setReminder(value, settings.reminderTime)
    }
  }
  function chooseTime(value: string) {
    close()
    setReminder(settings.reminderRepeat, value)
  }

  return (
    <Screen screenId="07-2" title="알림 설정" titleSize="m" onBack={handleBack}>
      <div className="flex flex-col gap-lg pt-xs">
        <SettingsGroup title="학습 알림">
          <SettingsLinkRow label="학습 리마인드" detail={repeatLabel(settings.reminderRepeat)} onSelect={openRepeat} />
          <SettingsLinkRow label="알림 시간" detail={settings.reminderTime} onSelect={openTime} />
        </SettingsGroup>
        <SettingsGroup title="복습 알림">
          <SettingsSwitchRow label="저장 항목 복습 알림" value="review" checked={notificationEnabled(settings, 'review')} onChange={setNotification} />
        </SettingsGroup>
        <SettingsGroup title="서비스 알림">
          <SettingsSwitchRow label="이벤트 · 혜택 알림" value="event" checked={notificationEnabled(settings, 'event')} onChange={setNotification} />
          <SettingsSwitchRow label="공지사항 알림" value="notice" checked={notificationEnabled(settings, 'notice')} onChange={setNotification} />
        </SettingsGroup>
        <p className="text-center text-caption font-medium text-text-secondary">알림 권한은 기기 설정에서 변경될 수 있어요.</p>
      </div>
      {sheet.kind === 'repeat' && (
        <OptionSheet screenId="07-2-repeat" title="학습 리마인드" options={REPEAT_OPTIONS} selected={settings.reminderRepeat} onSelect={chooseRepeat} onDismiss={close} />
      )}
      {sheet.kind === 'time' && (
        <OptionSheet screenId="07-2-time" title="알림 시간" options={TIME_OPTIONS} selected={settings.reminderTime} onSelect={chooseTime} onDismiss={close} />
      )}
    </Screen>
  )
}
