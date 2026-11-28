// 이미지와 실패 대체. 경로가 없거나 불러오기에 실패하면 fallback을 그린다(깨진 그림 표시가 보이지 않게).
// 기준: 명세 03.1 01-2(이미지 실패 대체 이미지), 03.2 02-4(배경 파일 없으면 대체), 10장.

import { useState } from 'react'
import type { ReactNode } from 'react'

type Props = {
  src: string | null
  alt: string
  className?: string
  fallback: ReactNode
}

export function FallbackImage({ src, alt, className = '', fallback }: Props) {
  if (src === null) {
    return <>{fallback}</>
  }
  // 경로가 바뀌면 key로 새로 만들어 실패 상태를 지운다.
  return <LoadedImage key={src} src={src} alt={alt} className={className} fallback={fallback} />
}

type LoadedProps = {
  src: string
  alt: string
  className: string
  fallback: ReactNode
}

type Load = { kind: 'shown' } | { kind: 'failed' }

// 상태 전이:
// | 지금 상태 | 사건    | 다음 상태 |
// | shown     | onError | failed    |
function LoadedImage({ src, alt, className, fallback }: LoadedProps) {
  const [load, setLoad] = useState<Load>({ kind: 'shown' })
  function handleError() {
    setLoad({ kind: 'failed' })
  }
  if (load.kind === 'failed') {
    return <>{fallback}</>
  }
  return <img src={src} alt={alt} className={className} onError={handleError} draggable={false} />
}
