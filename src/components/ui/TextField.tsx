// 글자 입력 칸: 이름표 + 56px 입력 + 안내/오류 문구. 포커스면 브랜드 테두리, 오류면 빨간 테두리와 문구.
// 기준: Figma Input(1:88 — 01-4 9:1805에서 읽음), 명세 04장 접근성(label 연결).

import type { ChangeEvent } from 'react'

type Props = {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  helper: string
  error: string | null
  maxLength?: number
}

export function TextField({ id, label, value, onChange, helper, error, maxLength }: Props) {
  const helperId = `${id}-helper`
  const border = error === null ? 'border-border-default focus-within:border-border-brand' : 'border-text-error'
  const helperColor = error === null ? 'text-text-tertiary' : 'text-text-error'
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChange(event.target.value)
  }
  return (
    <div className="flex w-full flex-col gap-xs">
      <label htmlFor={id} className="text-label-m font-bold text-text-secondary">
        {label}
      </label>
      <div className={`flex h-14 items-center rounded-lg border-2 bg-bg-surface px-md ${border}`}>
        <input
          id={id}
          value={value}
          maxLength={maxLength}
          aria-invalid={error !== null}
          aria-describedby={helperId}
          onChange={handleChange}
          className="w-full bg-transparent text-body-l text-text-primary outline-none"
        />
      </div>
      <p id={helperId} className={`text-caption font-medium ${helperColor}`}>
        {error ?? helper}
      </p>
    </div>
  )
}
