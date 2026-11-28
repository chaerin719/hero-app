// 도메인 시험용 고정 상태(명세 12장: 명시적으로 설정한 fixture). 앱 코드는 import하지 않는다.

import { createInitialState, type RootState } from './state'

export function onboardedFixture(): RootState {
  return {
    ...createInitialState(),
    user: {
      id: 'user-test',
      nickname: '시험',
      selectedAnimeId: 'jujutsu_kaisen',
      selectedCharacterId: 'gojo_satoru',
      planId: 'FREE',
    },
  }
}
