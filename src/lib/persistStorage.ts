// 저장소 읽기·쓰기 창구(Zustand persist storage). localStorage 값을 읽지 못하면(파싱 실패·모양 또는 버전 불일치·저장소 접근 오류)
// 그 값을 지우거나 덮어쓰지 않고 읽기 실패 상태로 둔다. 화면(app/StorageErrorScreen)이 알리고, 사용자가 고를 때만 지운다.
// 기준: 명세 E14(읽기 실패 시 안내 및 명시적 초기화, 자동 삭제 금지)·Q31(무단 초기화 없음),
// Zustand persist 'storage' 옵션 — https://zustand.docs.pmnd.rs/reference/integrations/persisting-store-data
// 명세와 다른 곳: 백업 복구는 두지 않는다(architecture-decisions B9 — 저장 크기 수 KB, 백업도 같은 localStorage에 있어 같이 잃는다).
// Zustand 기본 동작은 읽기 실패·버전 불일치 때 초기 상태로 시작하고 다음 저장에서 옛 값을 덮어쓴다 — 이것이 E14 '자동 삭제'다.

import { create } from 'zustand'
import type { PersistStorage, StorageValue } from 'zustand/middleware'

export type StorageHealth = { kind: 'ok' } | { kind: 'unreadable' }

export const useStorageHealth = create<{ health: StorageHealth }>(function initialHealth() {
  return { health: { kind: 'ok' } }
})

function setHealth(health: StorageHealth) {
  useStorageHealth.setState({ health })
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

// 저장값이 { state: 객체, version: 지금 버전 } 모양이면 그 값, 아니면 null.
function parseStored<S>(raw: string, version: number): StorageValue<S> | null {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return null
  }
  if (!isPlainObject(parsed) || parsed.version !== version || !isPlainObject(parsed.state)) {
    return null
  }
  return { state: parsed.state as S, version }
}

function readRaw(name: string): { kind: 'value'; raw: string | null } | { kind: 'error' } {
  try {
    return { kind: 'value', raw: window.localStorage.getItem(name) }
  } catch {
    return { kind: 'error' }
  }
}

// 읽기 상태 전이:
// | 지금 상태  | 사건                         | 다음 상태  |
// | 아무 상태  | 읽기: 값 없음(첫 실행)·정상 값 | ok         |
// | 아무 상태  | 읽기: 실패                   | unreadable (저장 막음) |
// | unreadable | 사용자가 '처음부터' 선택     | ok (값 지움, clearStoredValue) |
export function createGuardedStorage<S>(version: number): PersistStorage<S> {
  return {
    getItem(name) {
      const read = readRaw(name)
      if (read.kind === 'value' && read.raw === null) {
        setHealth({ kind: 'ok' })
        return null
      }
      const value = read.kind === 'value' ? parseStored<S>(read.raw ?? '', version) : null
      if (value === null) {
        console.error(`[storage] '${name}' 값을 읽지 못해 저장을 멈췄다(E14).`)
        setHealth({ kind: 'unreadable' })
        return null
      }
      setHealth({ kind: 'ok' })
      return value
    },
    setItem(name, value) {
      if (useStorageHealth.getState().health.kind === 'unreadable') {
        return
      }
      window.localStorage.setItem(name, JSON.stringify(value))
    },
    removeItem(name) {
      window.localStorage.removeItem(name)
    },
  }
}

// E14 명시적 초기화: 읽지 못한 값을 지우고 저장을 다시 연다.
export function clearStoredValue(name: string) {
  window.localStorage.removeItem(name)
  setHealth({ kind: 'ok' })
}
