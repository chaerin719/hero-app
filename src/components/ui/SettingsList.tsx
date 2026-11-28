// 설정 목록: 묶음 제목 + 흰 카드 안의 행. 행은 이동형(값 + ›)과 스위치형 두 가지.
// 기준: Figma List Row(1:446 — '마이페이지·설정 리스트. 이동(›)형과 스위치형'; 07-1 9:3112, 07-2 9:3153·9:3158),
// group-card(9:3111 — 테두리 1px·모서리 16px), Toggle(1:441 — 52×32, 켜짐 브랜드 · 꺼짐 bg-overlay + border-strong).
// 행마다 아래 테두리가 있다(마지막 행 포함, Figma 그대로).

import type { ReactNode } from 'react'

type GroupProps = {
  title: string
  children: ReactNode
}

export function SettingsGroup({ title, children }: GroupProps) {
  return (
    <section className="flex w-full flex-col gap-xs">
      <h2 className="text-label-m font-bold text-text-secondary">{title}</h2>
      <div className="flex w-full flex-col overflow-hidden rounded-lg border border-border-default bg-bg-surface">{children}</div>
    </section>
  )
}

type Tone = 'default' | 'danger'

const LABEL_TONE: Record<Tone, string> = {
  default: 'text-text-primary',
  danger: 'text-text-error',
}

// 목록 안에서 쓸 때는 value + onSelect로 넘겨 화살표 함수를 겹치지 않는다.
type LinkRowProps = {
  label: string
  detail?: string
  tone?: Tone
  value?: string
  onSelect: (value: string) => void
}

export function SettingsLinkRow({ label, detail, tone = 'default', value = '', onSelect }: LinkRowProps) {
  function handleClick() {
    onSelect(value)
  }
  return (
    <button
      type="button"
      onClick={handleClick}
      className="flex h-14 w-full shrink-0 items-center gap-sm border-b border-border-default px-md py-xs text-left"
    >
      <span className={`min-w-0 flex-1 text-body-l ${LABEL_TONE[tone]}`}>{label}</span>
      {detail !== undefined && <span className="shrink-0 text-body-m whitespace-nowrap text-text-secondary">{detail}</span>}
      <span aria-hidden="true" className="shrink-0 text-title-m font-bold text-text-tertiary">
        ›
      </span>
    </button>
  )
}

type SwitchRowProps = {
  label: string
  checked: boolean
  value?: string
  onChange: (value: string, next: boolean) => void
}

export function SettingsSwitchRow({ label, checked, value = '', onChange }: SwitchRowProps) {
  function handleClick() {
    onChange(value, !checked)
  }
  const track = checked ? 'border-bg-brand bg-bg-brand' : 'border-border-strong bg-bg-overlay'
  const knob = checked ? 'translate-x-[23px]' : 'translate-x-[4px]'
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={handleClick}
      className="flex h-14 w-full shrink-0 items-center gap-sm border-b border-border-default px-md py-xs text-left"
    >
      <span className="min-w-0 flex-1 text-body-l text-text-primary">{label}</span>
      <span className={`flex h-8 w-[52px] shrink-0 items-center rounded-full border ${track}`}>
        <span className={`size-6 rounded-full bg-bg-knob transition-transform ${knob}`} />
      </span>
    </button>
  )
}
