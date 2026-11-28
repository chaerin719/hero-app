// 01-4 닉네임 입력과 01-5 입장 중(같은 경로의 상태). 다음 → 사용자 저장 → 입장 중 → 홈.
// 기준: 명세 03.1 01-4·01-5, Figma node 9-1783·9-1813, D01(공백 제거 후 1~20자), 09.4(로딩은 상태 처리).
// Figma 01-4 안내 문구는 '2~10자'지만 명세 D01(1~20자)을 따르고 문구도 규칙에서 만든다(plan.md 7절 확인 요청).

import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { Chip } from '@/components/ui/Chip'
import { StepScreen } from '@/components/ui/StepScreen'
import { TextField } from '@/components/ui/TextField'
import { findAnime, findCharacter } from '@/data/content'
import { NICKNAME_MAX, normalizeNickname } from '@/domain/onboarding'
import { PATHS } from '@/lib/paths'
import { useHeroStore } from '@/lib/store'

// 입장 중 화면을 보여 주는 시간. 진행 막대도 이 시간 동안 찬다.
const ENTERING_MS = 2000

type View = { kind: 'editing' } | { kind: 'entering' }

export function NicknamePage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const animeId = params.get('anime') ?? ''
  const characterId = params.get('character') ?? ''
  const anime = findAnime(animeId)
  const character = findCharacter(characterId)
  const hasUser = useHeroStore((store) => store.user !== null)
  const completeOnboarding = useHeroStore((store) => store.completeOnboarding)
  const [nickname, setNickname] = useState('')
  const [view, setView] = useState<View>({ kind: 'editing' })

  // 화면 상태 전이:
  // | 지금 상태 | 사건            | 다음 상태 |
  // | editing   | 다음(저장 성공) | entering  |
  // | entering  | ENTERING_MS 경과 | 홈 이동   |
  useEffect(
    function enterHomeLater() {
      if (view.kind !== 'entering') {
        return
      }
      function goHome() {
        navigate(PATHS.home, { replace: true })
      }
      const timer = window.setTimeout(goHome, ENTERING_MS)
      return function cancel() {
        window.clearTimeout(timer)
      }
    },
    [view, navigate],
  )

  if (anime === undefined || character === undefined || character.animeId !== animeId || !character.selectable) {
    return <Navigate to={PATHS.anime} replace />
  }
  if (hasUser && view.kind === 'editing') {
    return <Navigate to={PATHS.home} replace />
  }

  if (view.kind === 'entering') {
    return <EnteringView animeTitle={anime.titleKo} />
  }

  const valid = normalizeNickname(nickname) !== null
  // 공백만 넣은 경우에만 오류로 보여 준다. 빈 칸은 '다음' 비활성으로 충분하다.
  const error = nickname.length > 0 && !valid ? '공백만으로는 만들 수 없어요' : null
  const callName = character.nameKo.split(' ')[0] ?? character.nameKo

  function handleBack() {
    navigate(`${PATHS.character}?anime=${animeId}&character=${characterId}`)
  }
  function handleNext() {
    const result = completeOnboarding({ animeId, characterId, nickname })
    if (result.kind === 'done') {
      setView({ kind: 'entering' })
    }
  }

  return (
    <StepScreen
      screenId="01-4"
      step={3}
      stepCount={3}
      title="닉네임을 입력해 주세요"
      subtitle={`${withSubjectParticle(callName)} 이 이름으로 불러줄 거예요`}
      gap={28}
      nextLabel="다음"
      nextDisabled={!valid}
      onNext={handleNext}
      onBack={handleBack}
    >
      <div className="flex flex-col items-center gap-[28px]">
        <div className="flex gap-xs">
          <Chip>{anime.titleKo}</Chip>
          <Chip>{character.nameKo}</Chip>
        </div>
        <TextField
          id="nickname"
          label="닉네임"
          value={nickname}
          onChange={setNickname}
          maxLength={NICKNAME_MAX}
          helper={`1~${NICKNAME_MAX}자로 입력해 주세요`}
          error={error}
        />
      </div>
    </StepScreen>
  )
}

type EnteringProps = {
  animeTitle: string
}

// 01-5 입장 중: 도시 배경 + 어두운 막 + 아래쪽 문구·진행 막대·팁.
function EnteringView({ animeTitle }: EnteringProps) {
  const fillStyle = { animation: `entering-fill ${ENTERING_MS}ms linear forwards` }
  return (
    <div className="relative flex h-full flex-col justify-end overflow-hidden bg-text-primary pb-[150px]" data-screen="01-5">
      <img src="/assets/background/entering_city.webp" alt="" className="absolute inset-0 size-full object-cover" draggable={false} />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-scrim-top to-scrim-bottom" />
      <div className="relative flex flex-col items-center gap-lg text-text-on-brand" role="status">
        <p className="text-center text-title-l font-bold">
          {animeTitle} 세계관으로
          <br />
          입장 중...
        </p>
        <div className="h-[6px] w-[220px] overflow-hidden rounded-[3px] bg-white/30">
          <div className="h-full bg-bg-brand" style={fillStyle} />
        </div>
        <p className="text-caption font-medium">Tip · 좋아하는 캐릭터의 대사로 일본어를 배워요</p>
      </div>
    </div>
  )
}

// 받침 있으면 '이', 없으면 '가'. 한글이 아닌 끝 글자는 '가'.
function withSubjectParticle(word: string): string {
  const last = word.charCodeAt(word.length - 1)
  const isHangul = last >= 0xac00 && last <= 0xd7a3
  const hasFinal = isHangul && (last - 0xac00) % 28 !== 0
  return hasFinal ? `${word}이` : `${word}가`
}
