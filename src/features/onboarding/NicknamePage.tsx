// 01-4 닉네임 입력과 01-5 입장 중(같은 경로의 상태). 시작 → 사용자 저장 → 입장 중 → 홈.
// 기준: 명세 03.1 01-4·01-5, Figma node 9-1783·9-1813, D01(공백 제거 후 1~20자), 09.4(로딩은 상태 처리).

import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { Button } from '@/components/ui/Button'
import { Screen } from '@/components/ui/Screen'
import { findCharacter } from '@/data/content'
import { NICKNAME_MAX, normalizeNickname } from '@/domain/onboarding'
import { PATHS } from '@/lib/paths'
import { useHeroStore } from '@/lib/store'

const ENTERING_MS = 1200

type View = { kind: 'editing' } | { kind: 'entering' }

export function NicknamePage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const animeId = params.get('anime') ?? ''
  const characterId = params.get('character') ?? ''
  const character = findCharacter(characterId)
  const hasUser = useHeroStore((store) => store.user !== null)
  const completeOnboarding = useHeroStore((store) => store.completeOnboarding)
  const [nickname, setNickname] = useState('')
  const [view, setView] = useState<View>({ kind: 'editing' })

  // 화면 상태 전이:
  // | 지금 상태 | 사건            | 다음 상태 |
  // | editing   | 시작(저장 성공) | entering  |
  // | entering  | 1.2초 경과      | 홈 이동   |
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

  if (character === undefined || character.animeId !== animeId) {
    return <Navigate to={PATHS.anime} replace />
  }
  if (hasUser && view.kind === 'editing') {
    return <Navigate to={PATHS.home} replace />
  }

  if (view.kind === 'entering') {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-md bg-bg-brand text-text-on-brand" data-screen="01-5">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-white/40 border-t-white" />
        <p className="text-body-l">{character.nameKo}와 만나는 중…</p>
      </div>
    )
  }

  const valid = normalizeNickname(nickname) !== null

  function handleBack() {
    navigate(`${PATHS.character}?anime=${animeId}`)
  }
  function handleSubmit() {
    const result = completeOnboarding({ animeId, characterId, nickname })
    if (result.kind === 'done') {
      setView({ kind: 'entering' })
    }
  }

  return (
    <Screen screenId="01-4" title="닉네임을 정해 주세요" onBack={handleBack}>
      <label className="block text-body-m text-text-tertiary" htmlFor="nickname">
        {character.nameKo}가 부를 이름이에요
      </label>
      <input
        id="nickname"
        value={nickname}
        maxLength={NICKNAME_MAX}
        onChange={(event) => setNickname(event.target.value)}
        className="mt-xs h-12 w-full rounded-lg border border-border-default bg-bg-surface px-md text-body-l"
        placeholder="1~20자"
      />
      <Button block className="mt-xl" disabled={!valid} onClick={handleSubmit}>
        시작하기
      </Button>
    </Screen>
  )
}
