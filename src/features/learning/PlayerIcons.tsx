// 영상 재생 아이콘. 삼각형은 칸 안에서 오른쪽으로 치우친다(시각 중심) — Figma 좌표 그대로.
// 기준: Figma 03-2 9:2009·03-3 9:2051(28px 칸), 03-4 9:2092(26px 칸), 03-3 9:2046·9:2055(이전·다음 22px 칸).
// 일시정지는 Figma에 없어 재생 아이콘과 같은 선 굵기·색으로 만들었다(docs/assets.md 'icon.pause').

type Size = 'large' | 'small'

type Props = {
  size: Size
}

export function PlayIcon({ size }: Props) {
  if (size === 'small') {
    return (
      <span className="relative block size-[26px]">
        <img src="/assets/icon/play.svg" alt="" width={16.0833} height={19.3333} className="absolute top-[3.33px] left-[6.58px]" draggable={false} />
      </span>
    )
  }
  return (
    <span className="relative block size-7">
      <img src="/assets/icon/play_lg.svg" alt="" width={17.1667} height={20.6667} className="absolute top-[3.67px] left-[7.17px]" draggable={false} />
    </span>
  )
}

export function PauseIcon({ size }: Props) {
  const box = size === 'small' ? 'size-[26px]' : 'size-7'
  return (
    <span className={`flex items-center justify-center ${box}`}>
      <img src="/assets/icon/pause.svg" alt="" width={17.1667} height={20.6667} draggable={false} />
    </span>
  )
}

type StepProps = {
  direction: 'previous' | 'next'
}

// 22px 칸 안 16.67%·20.83% 안쪽, 선 굵기 1px 바깥으로.
export function StepIcon({ direction }: StepProps) {
  const src = direction === 'previous' ? '/assets/icon/prev.svg' : '/assets/icon/next.svg'
  return (
    <span className="relative block size-[22px]">
      <img src={src} alt="" width={14.8333} height={16.6667} className="absolute top-[2.67px] left-[3.58px]" draggable={false} />
    </span>
  )
}
