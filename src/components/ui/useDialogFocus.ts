// 창(모달) 키보드 규칙 한 곳: 열리면 창 안으로 포커스, Tab·Shift+Tab은 창 안에서만 돈다(focus trap), Esc = 닫기, 닫히면 연 요소로 포커스를 돌린다.
// 기준: 명세 04장 접근성(키보드 포커스·모달 focus trap)·모달(닫기 규칙),
// WAI-ARIA APG Dialog (Modal) Pattern — https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
// 처음 포커스는 첫 버튼이 아니라 창 자체에 둔다(APG 허용): 03-8·07-5처럼 첫 버튼이 차감·변경 확정이라 Enter 한 번에 확정되지 않게.
// 겹쳐 열린 창은 맨 위 창만 키를 받는다.

import { useEffect, useEffectEvent, type RefObject } from 'react'

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'textarea:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ')

// 열린 순서대로 쌓은 창. 마지막이 맨 위.
const openDialogs: HTMLElement[] = []

function isTabbable(element: HTMLElement): boolean {
  return element.tabIndex >= 0
}

// Tab으로 갈 수 있는 것만(딤 버튼처럼 tabIndex -1로 뺀 버튼 제외).
function focusableIn(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(isTabbable)
}

function removeDialog(root: HTMLElement) {
  const index = openDialogs.lastIndexOf(root)
  if (index !== -1) {
    openDialogs.splice(index, 1)
  }
}

// root = tabIndex -1인 창 바깥 틀. onEscape가 없으면 Esc로 닫히지 않는다(02-3 레벨업·05-3 결과는 '확인'으로만 닫는다).
export function useDialogFocus(ref: RefObject<HTMLElement | null>, onEscape: (() => void) | undefined) {
  const escape = useEffectEvent(function escapeDialog() {
    if (onEscape !== undefined) {
      onEscape()
    }
  })

  useEffect(
    function trapFocus() {
      const root = ref.current
      if (root === null) {
        return
      }
      const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
      openDialogs.push(root)
      root.focus()

      function handleKeyDown(event: KeyboardEvent) {
        if (root === null || openDialogs.at(-1) !== root) {
          return
        }
        if (event.key === 'Escape') {
          event.preventDefault()
          escape()
          return
        }
        if (event.key !== 'Tab') {
          return
        }
        const items = focusableIn(root)
        const first = items[0]
        const last = items.at(-1)
        if (first === undefined || last === undefined) {
          event.preventDefault()
          root.focus()
          return
        }
        const active = document.activeElement
        const onItem = active instanceof HTMLElement && items.includes(active)
        if (event.shiftKey && (!onItem || active === first)) {
          event.preventDefault()
          last.focus()
          return
        }
        if (!event.shiftKey && (!onItem || active === last)) {
          event.preventDefault()
          first.focus()
        }
      }

      document.addEventListener('keydown', handleKeyDown)
      return function release() {
        document.removeEventListener('keydown', handleKeyDown)
        removeDialog(root)
        if (opener !== null && opener.isConnected) {
          opener.focus()
        }
      }
    },
    [ref],
  )
}
