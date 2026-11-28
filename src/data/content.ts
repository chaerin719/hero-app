// 정적 콘텐츠: 작품·캐릭터·회차·클립·대사·단어. 하드코딩은 이 폴더(콘텐츠)에만 둔다.
// 기준: 명세 09.1 정적 콘텐츠 모델, 10장, design/plan.md 7절(고객 자료 대기), architecture-decisions B6.
// 원천: src/data/seed/hero_content_seed_v1.json(검수 전). 고객 자료가 오기 전까지 1화 영상과 seed로 채운다.
// TODO(5-2): 클립 구간·자막·단어·명대사 확정본으로 교체(plan.md 7절 콘텐츠 1~4).

import seed from '@/data/seed/hero_content_seed_v1.json'
import type { BackgroundId } from '@/domain/level'

// 이미지 경로는 public/assets 기준(명세 10장 파일명 규칙). 없으면 null — 화면은 글자 대체를 그린다.
export type Anime = {
  id: string
  titleKo: string
  titleJa: string
  // 01-3 캐릭터 선택에 보이는 순서(Figma 01-3 순서).
  characterIds: string[]
  active: boolean
  coverImage: string | null
}

export type Character = {
  id: string
  animeId: string
  nameKo: string
  // 문장 안에서 부르는 이름(03-10 '고죠와 조금 더 가까워졌어요').
  shortNameKo: string
  nameJa: string
  // 01-3에서 고를 수 있는지. 고를 수 없는 캐릭터는 흐리게 보인다(Figma 01-3).
  selectable: boolean
  selectImage: string | null
  spriteImage: string | null
  avatarImage: string | null
  homeLine: { japanese: string; korean: string }
}

export type Episode = {
  id: string
  animeId: string
  season: number
  number: number
  title: string
  durationSec: number
  videoUrl: string | null
}

export type Clip = {
  id: string
  episodeId: string
  title: string
  startSec: number
  endSec: number
}

export type Dialogue = {
  id: string
  animeId: string
  episodeId: string | null
  // 03-5 '1기' 필터와 03-6 배지('1기 7화'). 화수를 모르면 null — 배지는 '1기'만.
  season: number
  episodeNumber: number | null
  speakerCharacterId: string
  japanese: string
  reading: string
  korean: string
  wordIds: string[]
  // 03-5 썸네일·03-6 장면. 없으면 화면이 명대사 그라데이션으로 대체한다.
  thumbnailImage: string | null
  sceneImage: string | null
}

export type Word = {
  id: string
  japanese: string
  reading: string
  korean: string
}

// 영상 대사 목록(03-3). 시각은 영상 기준 초.
export type Cue = {
  id: string
  episodeId: string
  startSec: number
  japanese: string
  reading: string
  korean: string
  wordIds: string[]
}

const JJK = seed.anime[0]

// TODO(고객 결정 1·2): 선택 범위와 캐릭터 목록. 지금은 권장안(주술회전·고죠만 동작, 나머지 출시 예정)과 Figma 01-2·01-3 목록을 따른다.
export const ANIME: Anime[] = [
  {
    id: JJK?.id ?? 'jujutsu_kaisen',
    titleKo: JJK?.titleKo ?? '주술회전',
    titleJa: '呪術廻戦',
    characterIds: ['gojo_satoru', 'geto_suguru', 'itadori_yuji', 'fushiguro_megumi'],
    active: true,
    coverImage: '/assets/anime/jujutsu_kaisen/cover.webp',
  },
  {
    id: 'naruto',
    titleKo: '나루토',
    titleJa: 'NARUTO',
    characterIds: [],
    active: false,
    coverImage: '/assets/anime/naruto/cover.webp',
  },
  {
    id: 'demon_slayer',
    titleKo: '귀멸의칼날',
    titleJa: '鬼滅の刃',
    characterIds: [],
    active: false,
    coverImage: '/assets/anime/demon_slayer/cover.webp',
  },
]

// 홈 레벨별 배경(02-1·02-4~02-6). 파일이 없으면 화면이 색 그라데이션으로 대체한다(02-4 예외).
// TODO(5-7): 카페·레스토랑·연회장 배경 Figma에서 받기.
export const BACKGROUND_IMAGES: Record<BackgroundId, string | null> = {
  shrine: '/assets/background/shrine.webp',
  cafe: null,
  restaurant: null,
  banquet: null,
}

export const CHARACTERS: Character[] = [
  {
    id: 'gojo_satoru',
    animeId: 'jujutsu_kaisen',
    nameKo: '고죠 사토루',
    shortNameKo: '고죠',
    nameJa: '五条悟',
    selectable: true,
    selectImage: '/assets/character/gojo_satoru/select.webp',
    spriteImage: '/assets/character/gojo_satoru/sprite.webp',
    avatarImage: '/assets/character/gojo_satoru/avatar.webp',
    homeLine: { japanese: '初めて見る顔だね。今日から一緒に勉強してみようか？', korean: '처음 보는 얼굴이네. 오늘부터 같이 공부해 볼까?' },
  },
  {
    id: 'geto_suguru',
    animeId: 'jujutsu_kaisen',
    nameKo: '게토 스구루',
    shortNameKo: '게토',
    nameJa: '夏油傑',
    selectable: false,
    selectImage: '/assets/character/geto_suguru/select.webp',
    spriteImage: null,
    avatarImage: null,
    homeLine: { japanese: '久しぶりだね。', korean: '오랜만이네.' },
  },
  {
    id: 'itadori_yuji',
    animeId: 'jujutsu_kaisen',
    nameKo: '이타도리 유지',
    shortNameKo: '이타도리',
    nameJa: '虎杖悠仁',
    selectable: false,
    selectImage: '/assets/character/itadori_yuji/select.webp',
    spriteImage: null,
    avatarImage: null,
    homeLine: { japanese: 'よろしくな！一緒に頑張ろうぜ。', korean: '잘 부탁해! 같이 힘내자.' },
  },
  {
    id: 'fushiguro_megumi',
    animeId: 'jujutsu_kaisen',
    nameKo: '후시구로 메구미',
    shortNameKo: '메구미',
    nameJa: '伏黒恵',
    selectable: false,
    selectImage: '/assets/character/fushiguro_megumi/select.webp',
    spriteImage: null,
    avatarImage: null,
    homeLine: { japanese: '…始めるぞ。', korean: '…시작한다.' },
  },
  {
    id: 'nanami_kento',
    animeId: 'jujutsu_kaisen',
    nameKo: '나나미 켄토',
    shortNameKo: '나나미',
    nameJa: '七海建人',
    selectable: false,
    selectImage: null,
    spriteImage: null,
    avatarImage: null,
    homeLine: { japanese: '時間内に終わらせましょう。', korean: '시간 안에 끝냅시다.' },
  },
  {
    id: 'kugisaki_nobara',
    animeId: 'jujutsu_kaisen',
    nameKo: '쿠기사키 노바라',
    shortNameKo: '노바라',
    nameJa: '釘崎野薔薇',
    selectable: false,
    selectImage: null,
    spriteImage: null,
    avatarImage: null,
    homeLine: { japanese: 'さっさと始めるわよ！', korean: '얼른 시작하자!' },
  },
]

export const EPISODES: Episode[] = [
  {
    id: 'jjk_s01e01',
    animeId: 'jujutsu_kaisen',
    season: 1,
    number: 1,
    title: '료멘 스쿠나',
    durationSec: 1436,
    videoUrl: '/media/jjk_s01e01_720p.mp4',
  },
  {
    id: 'jjk_s01e02',
    animeId: 'jujutsu_kaisen',
    season: 1,
    number: 2,
    title: '나를 위해',
    durationSec: 1440,
    videoUrl: null,
  },
]

// TODO(5-2): 고객 클립 구간(plan.md 7절 콘텐츠 2). 지금은 임시 구간.
export const CLIPS: Clip[] = [
  { id: 'jjk_s01e01_clip1', episodeId: 'jjk_s01e01', title: '오프닝 장면', startSec: 0, endSec: 45 },
  { id: 'jjk_s01e01_clip2', episodeId: 'jjk_s01e01', title: '할아버지의 유언', startSec: 300, endSec: 360 },
  { id: 'jjk_s01e01_clip3', episodeId: 'jjk_s01e01', title: '첫 주령', startSec: 600, endSec: 660 },
]

// 명대사 목록 = Figma 03-5에 보이는 고죠 명대사 5개 + seed 5개(모두 검수 전).
// Figma 명대사의 읽기·단어는 Figma 03-6(大丈夫·僕·最強)을 따르고, 나머지 읽기·단어는 임시로 채웠다.
// TODO(고객 콘텐츠 4): 명대사 확정본(원문·읽기·뜻·화자·회차 확인)으로 교체.
const FIGMA_DIALOGUES: Dialogue[] = [
  {
    id: 'jjk_quote_gojo_saikyou',
    animeId: 'jujutsu_kaisen',
    episodeId: null,
    season: 1,
    episodeNumber: 7,
    speakerCharacterId: 'gojo_satoru',
    japanese: '大丈夫、僕 最強だから',
    reading: 'だいじょうぶ、ぼく さいきょう だから',
    korean: '괜찮아, 나는 최강이니까',
    wordIds: ['w_daijoubu', 'w_boku', 'w_saikyou'],
    thumbnailImage: '/assets/scene/jjk_gojo_portrait.webp',
    sceneImage: '/assets/scene/jjk_gojo_blindfold.webp',
  },
  {
    id: 'jjk_quote_gojo_tatakau',
    animeId: 'jujutsu_kaisen',
    episodeId: null,
    season: 1,
    episodeNumber: null,
    speakerCharacterId: 'gojo_satoru',
    japanese: '君は何のために戦う？',
    reading: 'きみは なんのために たたかう？',
    korean: '넌 무엇을 위해 싸우는 거지?',
    wordIds: ['w_kimi', 'w_tatakau'],
    thumbnailImage: '/assets/scene/jjk_gojo_portrait.webp',
    sceneImage: '/assets/scene/jjk_gojo_portrait.webp',
  },
  {
    id: 'jjk_quote_gojo_noroi',
    animeId: 'jujutsu_kaisen',
    episodeId: null,
    season: 1,
    episodeNumber: null,
    speakerCharacterId: 'gojo_satoru',
    japanese: '愛ほど歪んだ呪いはないよ',
    reading: 'あいほど ゆがんだ のろいは ないよ',
    korean: '사랑만큼 뒤틀린 저주는 없어',
    wordIds: ['w_ai', 'w_yugamu', 'w_noroi'],
    thumbnailImage: '/assets/scene/jjk_geto_portrait.webp',
    sceneImage: '/assets/scene/jjk_geto_portrait.webp',
  },
  {
    id: 'jjk_quote_gojo_risou',
    animeId: 'jujutsu_kaisen',
    episodeId: null,
    season: 1,
    episodeNumber: null,
    speakerCharacterId: 'gojo_satoru',
    japanese: '理想だけでは世界は変わらない',
    reading: 'りそうだけでは せかいは かわらない',
    korean: '이상만으로는 세상을 바꿀 수 없어',
    wordIds: ['w_risou', 'w_sekai', 'w_kawaru'],
    thumbnailImage: '/assets/scene/jjk_geto_portrait.webp',
    sceneImage: '/assets/scene/jjk_geto_portrait.webp',
  },
  {
    id: 'jjk_quote_gojo_nantoka',
    animeId: 'jujutsu_kaisen',
    episodeId: null,
    season: 1,
    episodeNumber: null,
    speakerCharacterId: 'gojo_satoru',
    japanese: 'ま、なんとかなるでしょ',
    reading: 'ま、なんとかなるでしょ',
    korean: '뭐, 어떻게든 되겠지',
    wordIds: ['w_nantoka'],
    thumbnailImage: '/assets/scene/jjk_gojo_portrait.webp',
    sceneImage: '/assets/scene/jjk_gojo_portrait.webp',
  },
]

// seed 화자는 이름 문자열뿐이라 순서대로 캐릭터 id를 붙였다(seed: 이타도리·메구미·나나미·고죠·쿠기사키).
const SPEAKER_BY_DIALOGUE_ID: Record<string, string> = {
  jjk_quote_01: 'itadori_yuji',
  jjk_quote_02: 'fushiguro_megumi',
  jjk_quote_03: 'nanami_kento',
  jjk_quote_04: 'gojo_satoru',
  jjk_quote_05: 'kugisaki_nobara',
}

const WORD_IDS_BY_DIALOGUE_ID: Record<string, string[]> = {
  jjk_quote_01: ['w_tsuyoi', 'w_hito', 'w_tasukeru'],
}

export const DIALOGUES: Dialogue[] = [...FIGMA_DIALOGUES, ...seed.dialogues.map(toDialogue)]

function toDialogue(raw: (typeof seed.dialogues)[number]): Dialogue {
  const fromEpisodeOne = raw.id === 'jjk_quote_01'
  return {
    id: raw.id,
    animeId: raw.animeId,
    episodeId: fromEpisodeOne ? 'jjk_s01e01' : null,
    season: 1,
    episodeNumber: fromEpisodeOne ? 1 : null,
    speakerCharacterId: SPEAKER_BY_DIALOGUE_ID[raw.id] ?? 'gojo_satoru',
    japanese: raw.japanese,
    reading: raw.reading,
    korean: raw.korean,
    wordIds: WORD_IDS_BY_DIALOGUE_ID[raw.id] ?? [],
    thumbnailImage: null,
    sceneImage: null,
  }
}

// TODO(5-2): 단어 확정본(plan.md 7절 콘텐츠 3).
export const WORDS: Word[] = [
  { id: 'w_tsuyoi', japanese: '強い', reading: 'つよい', korean: '강하다' },
  { id: 'w_hito', japanese: '人', reading: 'ひと', korean: '사람' },
  { id: 'w_tasukeru', japanese: '助ける', reading: 'たすける', korean: '돕다' },
  { id: 'w_daijoubu', japanese: '大丈夫', reading: 'だいじょうぶ', korean: '괜찮다, 문제없다' },
  { id: 'w_boku', japanese: '僕', reading: 'ぼく', korean: '나 (남성 1인칭)' },
  { id: 'w_saikyou', japanese: '最強', reading: 'さいきょう', korean: '최강, 가장 강함' },
  { id: 'w_kimi', japanese: '君', reading: 'きみ', korean: '너, 자네' },
  { id: 'w_tatakau', japanese: '戦う', reading: 'たたかう', korean: '싸우다' },
  { id: 'w_ai', japanese: '愛', reading: 'あい', korean: '사랑' },
  { id: 'w_yugamu', japanese: '歪む', reading: 'ゆがむ', korean: '뒤틀리다, 일그러지다' },
  { id: 'w_noroi', japanese: '呪い', reading: 'のろい', korean: '저주' },
  { id: 'w_risou', japanese: '理想', reading: 'りそう', korean: '이상' },
  { id: 'w_sekai', japanese: '世界', reading: 'せかい', korean: '세계, 세상' },
  { id: 'w_kawaru', japanese: '変わる', reading: 'かわる', korean: '바뀌다, 변하다' },
  { id: 'w_nantoka', japanese: '何とか', reading: 'なんとか', korean: '어떻게든' },
]

// TODO(5-2): 전사 교정본으로 교체. 지금은 1화 대사 일부.
export const CUES: Cue[] = [
  { id: 'cue_01', episodeId: 'jjk_s01e01', startSec: 0, japanese: 'おはよう', reading: 'おはよう', korean: '좋은 아침', wordIds: [] },
  { id: 'cue_02', episodeId: 'jjk_s01e01', startSec: 37, japanese: 'なんだよ、これ', reading: 'なんだよ、これ', korean: '뭐야, 이거', wordIds: [] },
  {
    id: 'cue_03',
    episodeId: 'jjk_s01e01',
    startSec: 310,
    japanese: 'オマエは強いから人を助けろ。',
    reading: 'おまえは つよいから ひとを たすけろ。',
    korean: '너는 강하니까 사람을 도와라.',
    wordIds: ['w_tsuyoi', 'w_hito', 'w_tasukeru'],
  },
]

export function findAnime(animeId: string): Anime | undefined {
  return ANIME.find((anime) => anime.id === animeId)
}

export function findCharacter(characterId: string): Character | undefined {
  return CHARACTERS.find((character) => character.id === characterId)
}

export function findEpisode(episodeId: string): Episode | undefined {
  return EPISODES.find((episode) => episode.id === episodeId)
}

export function findClip(clipId: string): Clip | undefined {
  return CLIPS.find((clip) => clip.id === clipId)
}

export function findDialogue(dialogueId: string): Dialogue | undefined {
  return DIALOGUES.find((dialogue) => dialogue.id === dialogueId)
}

export function findWord(wordId: string): Word | undefined {
  return WORDS.find((word) => word.id === wordId)
}

// 작품의 선택 목록(01-3·07-3). 순서는 Anime.characterIds를 따른다.
export function charactersOf(animeId: string): Character[] {
  const anime = findAnime(animeId)
  if (anime === undefined) {
    return []
  }
  const roster: Character[] = []
  for (const characterId of anime.characterIds) {
    const character = findCharacter(characterId)
    if (character !== undefined) {
      roster.push(character)
    }
  }
  return roster
}

export function cuesOf(episodeId: string): Cue[] {
  return CUES.filter((cue) => cue.episodeId === episodeId)
}

export function characterName(characterId: string): string {
  return findCharacter(characterId)?.nameKo ?? characterId
}

export function characterShortName(characterId: string): string {
  return findCharacter(characterId)?.shortNameKo ?? characterId
}

// 명대사 출처 표시(03-6 배지): '1기 7화' 또는 화수를 모르면 '1기'.
export function dialogueSourceLabel(dialogue: Dialogue): string {
  if (dialogue.episodeNumber === null) {
    return `${dialogue.season}기`
  }
  return `${dialogue.season}기 ${dialogue.episodeNumber}화`
}

// 03-1 명대사 카드 표지: 선택 캐릭터의 첫 명대사. 없으면 목록의 첫 명대사.
export function featuredDialogue(characterId: string): Dialogue | undefined {
  const own = DIALOGUES.find((dialogue) => dialogue.speakerCharacterId === characterId)
  if (own !== undefined) {
    return own
  }
  return DIALOGUES[0]
}

export type Sentence = {
  id: string
  japanese: string
  reading: string
  korean: string
}

// 저장함의 '대사'는 명대사(Dialogue)나 영상 대사(Cue) 중 하나다. 같은 모양으로 꺼낸다.
export function findSentence(sentenceId: string): Sentence | undefined {
  const dialogue = findDialogue(sentenceId)
  if (dialogue !== undefined) {
    return dialogue
  }
  return CUES.find((cue) => cue.id === sentenceId)
}
