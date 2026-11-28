// 06-6·06-7 확인 창 안의 정보 줄(왼쪽 이름, 오른쪽 파란 굵은 값).
// 기준: Figma Info(06-6 35:3993·35:3996, 06-7 35:4071·35:4074 — 바탕 bg-base, 모서리 12px, 안쪽 14px, 이름 14px Medium, 값 18px Bold, 줄 높이 1.2배 → 높이 50px).

type Props = {
  label: string
  value: string
}

export function CreditInfoRow({ label, value }: Props) {
  return (
    <div className="flex w-full items-center justify-between rounded-[12px] bg-bg-base p-[14px] leading-[1.2] whitespace-nowrap">
      <span className="text-body-m font-medium text-text-secondary">{label}</span>
      <span className="text-[18px] font-bold text-text-brand">{value}</span>
    </div>
  )
}
