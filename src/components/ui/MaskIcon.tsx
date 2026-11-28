// 한 가지 색 선 아이콘. SVG 파일을 마스크로 써서 글자색(currentColor)으로 칠한다 — 활성/비활성 색을 파일 하나로.
// 기준: Figma Nav Item(1:151, 활성은 브랜드 블루), 02-1 Tab Bar(35:3177). 크기는 SVG 파일의 width·height 그대로.

import type { CSSProperties } from 'react'

type Props = {
  src: string
  width: number
  height: number
}

export function MaskIcon({ src, width, height }: Props) {
  const mask = `url(${src}) center / 100% 100% no-repeat`
  const style: CSSProperties = { width, height, mask, WebkitMask: mask }
  return <span aria-hidden className="block shrink-0 bg-current" style={style} />
}
