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
  // 이름 읽기(06-1 목록·06-2 머리·말풍선 이름표, Figma 'ごじょう さとる').
  nameReadingJa: string
  // 01-3에서 고를 수 있는지. 고를 수 없는 캐릭터는 흐리게 보인다(Figma 01-3).
  selectable: boolean
  selectImage: string | null
  spriteImage: string | null
  avatarImage: string | null
  // 홈 대사창(02-1·02-4~02-6). 배경별로 두고, 없는 배경은 이전 해금 배경의 대사를 쓴다(domain/level latestUnlocked).
  homeLines: Record<BackgroundId, HomeLine | null>
}

export type HomeLine = { japanese: string; korean: string }

export type Episode = {
  id: string
  animeId: string
  season: number
  number: number
  title: string
  durationSec: number
  videoUrl: string | null
  // 03-2 회차 카드 표지. 없으면 그라데이션으로 대체한다.
  coverImage: string | null
}

export type Clip = {
  id: string
  episodeId: string
  // 03-11 제목 = 클립 대표 대사의 한국어 뜻(Figma 03-11 방식).
  title: string
  startSec: number
  endSec: number
  thumbnailImage: string | null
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

// 영상 대사 목록(03-3·03-4). 시각은 영상 파일의 소리 기준 초, endSec은 03-4 구간 반복의 끝.
export type Cue = {
  id: string
  episodeId: string
  startSec: number
  endSec: number
  // Dialogue Card 머리의 화자 이름(일본어). 조연도 있어 캐릭터 id가 아니라 이름으로 둔다.
  speakerJa: string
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

// 홈 레벨별 배경(02-1·02-4~02-6, Figma 35-3136·35-3334·35-3398·35-3462 원본). null이면 이전 해금 배경을 쓴다(02-4 예외).
export const BACKGROUND_IMAGES: Record<BackgroundId, string | null> = {
  shrine: '/assets/background/shrine.webp',
  cafe: '/assets/background/cafe.webp',
  restaurant: '/assets/background/restaurant.webp',
  banquet: '/assets/background/banquet.webp',
}

// 배경 이름: 홈 배경 대체 글(02-1)과 레벨업 해금 안내(02-3)가 같이 쓴다.
export const BACKGROUND_NAMES: Record<BackgroundId, string> = {
  shrine: '신사',
  cafe: '카페',
  restaurant: '레스토랑',
  banquet: '연회장',
}

export const CHARACTERS: Character[] = [
  {
    id: 'gojo_satoru',
    animeId: 'jujutsu_kaisen',
    nameKo: '고죠 사토루',
    shortNameKo: '고죠',
    nameJa: '五条悟',
    nameReadingJa: 'ごじょう さとる',
    selectable: true,
    selectImage: '/assets/character/gojo_satoru/select.webp',
    spriteImage: '/assets/character/gojo_satoru/sprite.webp',
    avatarImage: '/assets/character/gojo_satoru/avatar.webp',
    // 대사는 Figma 02-1·02-4·02-5·02-6 그대로.
    homeLines: {
      shrine: { japanese: '初めて見る顔だね。今日から一緒に勉強してみようか？', korean: '처음 보는 얼굴이네. 오늘부터 같이 공부해 볼까?' },
      cafe: { japanese: '今日は少し落ち着いた場所で一緒に勉強してみようか？', korean: '오늘은 좀 여유로운 곳에서 같이 공부해 볼까?' },
      restaurant: { japanese: 'ずいぶん上達したね！難しい日本語にも挑戦してみよう。', korean: '제법 늘었네! 이제 어려운 일본어도 함께 도전해 보자.' },
      banquet: { japanese: 'ここまで来るなんて、すごいじゃん！これからも一緒にいよう。', korean: '여기까지 오다니, 대단하잖아! 앞으로도 함께하자.' },
    },
  },
  {
    id: 'geto_suguru',
    animeId: 'jujutsu_kaisen',
    nameKo: '게토 스구루',
    shortNameKo: '게토',
    nameJa: '夏油傑',
    nameReadingJa: 'げとう すぐる',
    selectable: false,
    selectImage: '/assets/character/geto_suguru/select.webp',
    spriteImage: null,
    avatarImage: '/assets/character/geto_suguru/avatar.webp',
    homeLines: { shrine: { japanese: '久しぶりだね。', korean: '오랜만이네.' }, cafe: null, restaurant: null, banquet: null },
  },
  {
    id: 'itadori_yuji',
    animeId: 'jujutsu_kaisen',
    nameKo: '이타도리 유지',
    shortNameKo: '이타도리',
    nameJa: '虎杖悠仁',
    nameReadingJa: 'いたどり ゆうじ',
    selectable: false,
    selectImage: '/assets/character/itadori_yuji/select.webp',
    spriteImage: null,
    avatarImage: null,
    homeLines: { shrine: { japanese: 'よろしくな！一緒に頑張ろうぜ。', korean: '잘 부탁해! 같이 힘내자.' }, cafe: null, restaurant: null, banquet: null },
  },
  {
    id: 'fushiguro_megumi',
    animeId: 'jujutsu_kaisen',
    nameKo: '후시구로 메구미',
    shortNameKo: '메구미',
    nameJa: '伏黒恵',
    nameReadingJa: 'ふしぐろ めぐみ',
    selectable: false,
    selectImage: '/assets/character/fushiguro_megumi/select.webp',
    spriteImage: null,
    avatarImage: '/assets/character/fushiguro_megumi/avatar.webp',
    homeLines: { shrine: { japanese: '…始めるぞ。', korean: '…시작한다.' }, cafe: null, restaurant: null, banquet: null },
  },
  {
    id: 'nanami_kento',
    animeId: 'jujutsu_kaisen',
    nameKo: '나나미 켄토',
    shortNameKo: '나나미',
    nameJa: '七海建人',
    nameReadingJa: 'ななみ けんと',
    selectable: false,
    selectImage: null,
    spriteImage: null,
    avatarImage: null,
    homeLines: { shrine: { japanese: '時間内に終わらせましょう。', korean: '시간 안에 끝냅시다.' }, cafe: null, restaurant: null, banquet: null },
  },
  {
    id: 'kugisaki_nobara',
    animeId: 'jujutsu_kaisen',
    nameKo: '쿠기사키 노바라',
    shortNameKo: '노바라',
    nameJa: '釘崎野薔薇',
    nameReadingJa: 'くぎさき のばら',
    selectable: false,
    selectImage: null,
    spriteImage: null,
    avatarImage: null,
    homeLines: { shrine: { japanese: 'さっさと始めるわよ！', korean: '얼른 시작하자!' }, cafe: null, restaurant: null, banquet: null },
  },
  // 05-1 랭킹에만 나오는 캐릭터(Figma 05-1 순위 행). 학습·채팅 콘텐츠가 없어 고를 수 없다.
  {
    id: 'okkotsu_yuta',
    animeId: 'jujutsu_kaisen',
    nameKo: '옷코츠 유타',
    shortNameKo: '옷코츠',
    nameJa: '乙骨憂太',
    nameReadingJa: 'おっこつ ゆうた',
    selectable: false,
    selectImage: null,
    spriteImage: null,
    avatarImage: '/assets/character/okkotsu_yuta/avatar.webp',
    homeLines: { shrine: null, cafe: null, restaurant: null, banquet: null },
  },
  {
    id: 'uzumaki_naruto',
    animeId: 'naruto',
    nameKo: '우즈마키 나루토',
    shortNameKo: '나루토',
    nameJa: 'うずまきナルト',
    nameReadingJa: 'うずまき なると',
    selectable: false,
    selectImage: null,
    spriteImage: null,
    avatarImage: '/assets/character/uzumaki_naruto/avatar.webp',
    homeLines: { shrine: null, cafe: null, restaurant: null, banquet: null },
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
    coverImage: '/assets/episode/jjk_s01e01/cover.webp',
  },
  {
    id: 'jjk_s01e02',
    animeId: 'jujutsu_kaisen',
    season: 1,
    number: 2,
    title: '나를 위해',
    durationSec: 1440,
    videoUrl: null,
    coverImage: null,
  },
]

// TODO(고객 콘텐츠 2): 고객 클립 구간으로 교체. 지금은 1화 전사(media/ep01_transcript_ja.json, 소리 기준)에서 고른 4개.
// 1화 파일은 앞부분 뒤로 화면이 소리보다 늦어 클립 1만 대사와 장면이 맞는다(plan.md 7절 콘텐츠 1).
// 썸네일은 클립 구간 안의 영상 프레임(hero-scripts/bake_video_assets.py).
export const CLIPS: Clip[] = [
  {
    id: 'jjk_s01e01_clip1',
    episodeId: 'jjk_s01e01',
    title: '남 걱정할 때가 아니야',
    startSec: 36.5,
    endSec: 48,
    thumbnailImage: '/assets/episode/jjk_s01e01/clip1.webp',
  },
  {
    id: 'jjk_s01e01_clip2',
    episodeId: 'jjk_s01e01',
    title: '꽤 마음에 들거든, 오컬트 연구회 분위기',
    startSec: 446.5,
    endSec: 478,
    thumbnailImage: '/assets/episode/jjk_s01e01/clip2.webp',
  },
  {
    id: 'jjk_s01e01_clip3',
    episodeId: 'jjk_s01e01',
    title: '남자는 폼 잡고 죽고 싶은 법이야',
    startSec: 541,
    endSec: 562.5,
    thumbnailImage: '/assets/episode/jjk_s01e01/clip3.webp',
  },
  {
    id: 'jjk_s01e01_clip4',
    episodeId: 'jjk_s01e01',
    title: '너는 강하니까 사람을 도와라',
    startSec: 576.5,
    endSec: 600,
    thumbnailImage: '/assets/episode/jjk_s01e01/clip4.webp',
  },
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

// TODO(고객 콘텐츠 3): 단어 확정본으로 교체.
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
  { id: 'w_shinpai', japanese: '心配', reading: 'しんぱい', korean: '걱정' },
  { id: 'w_baai', japanese: '場合', reading: 'ばあい', korean: '경우, 때' },
  { id: 'w_shikei', japanese: '死刑', reading: 'しけい', korean: '사형' },
  { id: 'w_kettei', japanese: '決定', reading: 'けってい', korean: '결정' },
  { id: 'w_undoubu', japanese: '運動部', reading: 'うんどうぶ', korean: '운동부' },
  { id: 'w_muku', japanese: '向く', reading: 'むく', korean: '맞다, 어울리다' },
  { id: 'w_muri', japanese: '無理', reading: 'むり', korean: '무리' },
  { id: 'w_nokoru', japanese: '残る', reading: 'のこる', korean: '남다' },
  { id: 'w_kowai', japanese: '怖い', reading: 'こわい', korean: '무섭다' },
  { id: 'w_suki', japanese: '好き', reading: 'すき', korean: '좋아함' },
  { id: 'w_kaeru', japanese: '帰る', reading: 'かえる', korean: '돌아가다' },
  { id: 'w_senpai', japanese: '先輩', reading: 'せんぱい', korean: '선배' },
  { id: 'w_kiniiru', japanese: '気に入る', reading: 'きにいる', korean: '마음에 들다' },
  { id: 'w_kuuki', japanese: '空気', reading: 'くうき', korean: '공기, 분위기' },
  { id: 'w_hima', japanese: '暇', reading: 'ひま', korean: '한가함' },
  { id: 'w_hanashi', japanese: '話', reading: 'はなし', korean: '이야기' },
  { id: 'w_kiku', japanese: '聞く', reading: 'きく', korean: '듣다' },
  { id: 'w_kyoumi', japanese: '興味', reading: 'きょうみ', korean: '흥미, 관심' },
  { id: 'w_saigo', japanese: '最後', reading: 'さいご', korean: '마지막' },
  { id: 'w_shinu', japanese: '死ぬ', reading: 'しぬ', korean: '죽다' },
  { id: 'w_otoko', japanese: '男', reading: 'おとこ', korean: '남자' },
  { id: 'w_mago', japanese: '孫', reading: 'まご', korean: '손주' },
  { id: 'w_sukuu', japanese: '救う', reading: 'すくう', korean: '구하다' },
  { id: 'w_mayou', japanese: '迷う', reading: 'まよう', korean: '망설이다, 헤매다' },
  { id: 'w_kansha', japanese: '感謝', reading: 'かんしゃ', korean: '감사' },
  { id: 'w_oozei', japanese: '大勢', reading: 'おおぜい', korean: '많은 사람' },
  { id: 'w_kakomu', japanese: '囲む', reading: 'かこむ', korean: '둘러싸다' },
  { id: 'w_ore', japanese: '俺', reading: 'おれ', korean: '나 (남성, 거친 말)' },
]

// TODO(고객 콘텐츠 3): 자막 확정본으로 교체. 지금은 1화 전사에서 클립 4개 구간만 교정해 읽기·뜻·단어를 붙였다(검수 전).
// 전체 영상(03-3)도 이 대사만 보인다. 시각은 전사 세그먼트 경계, 화자는 장면 기준.
export const CUES: Cue[] = [
  {
    id: 'jjk_s01e01_c1_01',
    episodeId: 'jjk_s01e01',
    startSec: 36.8,
    endSec: 38.0,
    speakerJa: '虎杖悠仁',
    japanese: 'なんだよ、これ',
    reading: 'なんだよ、これ',
    korean: '뭐야, 이거',
    wordIds: [],
  },
  {
    id: 'jjk_s01e01_c1_02',
    episodeId: 'jjk_s01e01',
    startSec: 38.0,
    endSec: 43.2,
    speakerJa: '五条悟',
    japanese: '人の心配してる場合じゃないよ、虎杖悠仁',
    reading: 'ひとの しんぱいしてる ばあいじゃないよ、いたどり ゆうじ',
    korean: '남 걱정할 때가 아니야, 이타도리 유지.',
    wordIds: ['w_hito', 'w_shinpai', 'w_baai'],
  },
  {
    id: 'jjk_s01e01_c1_03',
    episodeId: 'jjk_s01e01',
    startSec: 43.2,
    endSec: 47.9,
    speakerJa: '五条悟',
    japanese: '君の秘匿死刑が決定した',
    reading: 'きみの ひとくしけいが けっていした',
    korean: '너의 비밀 사형이 결정됐어.',
    wordIds: ['w_kimi', 'w_shikei', 'w_kettei'],
  },
  {
    id: 'jjk_s01e01_c2_01',
    episodeId: 'jjk_s01e01',
    startSec: 446.9,
    endSec: 449.8,
    speakerJa: '佐々木',
    japanese: '虎杖、あんた運動部の方が向いてるよ',
    reading: 'いたどり、あんた うんどうぶの ほうが むいてるよ',
    korean: '이타도리, 넌 운동부가 더 어울려.',
    wordIds: ['w_undoubu', 'w_muku'],
  },
  {
    id: 'jjk_s01e01_c2_02',
    episodeId: 'jjk_s01e01',
    startSec: 449.8,
    endSec: 453.3,
    speakerJa: '佐々木',
    japanese: '無理してオカ研残らなくていいんじゃない？',
    reading: 'むりして おかけん のこらなくて いいんじゃない？',
    korean: '무리해서 오컬트 연구회에 남지 않아도 되지 않아?',
    wordIds: ['w_muri', 'w_nokoru'],
  },
  {
    id: 'jjk_s01e01_c2_03',
    episodeId: 'jjk_s01e01',
    startSec: 453.9,
    endSec: 458.6,
    speakerJa: '虎杖悠仁',
    japanese: 'あいつら怖いの好きなくせに、俺がいないと心霊スポット行けないじゃん',
    reading: 'あいつら こわいの すきな くせに、おれが いないと しんれいスポット いけないじゃん',
    korean: '걔네 무서운 거 좋아하면서, 나 없으면 심령 스폿에 못 가잖아.',
    wordIds: ['w_kowai', 'w_suki'],
  },
  {
    id: 'jjk_s01e01_c2_04',
    episodeId: 'jjk_s01e01',
    startSec: 458.6,
    endSec: 460.2,
    speakerJa: '佐々木',
    japanese: '好きだから怖いのよ',
    reading: 'すきだから こわいのよ',
    korean: '좋아하니까 무서운 거야.',
    wordIds: ['w_suki', 'w_kowai'],
  },
  {
    id: 'jjk_s01e01_c2_05',
    episodeId: 'jjk_s01e01',
    startSec: 471.0,
    endSec: 474.8,
    speakerJa: '虎杖悠仁',
    japanese: '五時までに帰りたいからさ、先輩がいいなら居させてよ',
    reading: 'ごじまでに かえりたいからさ、せんぱいが いいなら いさせてよ',
    korean: '5시까지 돌아가고 싶거든. 선배만 괜찮으면 있게 해 줘.',
    wordIds: ['w_kaeru', 'w_senpai'],
  },
  {
    id: 'jjk_s01e01_c2_06',
    episodeId: 'jjk_s01e01',
    startSec: 474.8,
    endSec: 478.0,
    speakerJa: '虎杖悠仁',
    japanese: '結構気に入ってんだ、オカ研の空気',
    reading: 'けっこう きにいってんだ、おかけんの くうき',
    korean: '꽤 마음에 들거든, 오컬트 연구회 분위기.',
    wordIds: ['w_kiniiru', 'w_kuuki'],
  },
  {
    id: 'jjk_s01e01_c3_01',
    episodeId: 'jjk_s01e01',
    startSec: 541.1,
    endSec: 544.1,
    speakerJa: '虎杖倭助',
    japanese: 'よし、暇な俺の話を聞け',
    reading: 'よし、ひまな おれの はなしを きけ',
    korean: '좋아, 한가한 내 얘기를 들어라.',
    wordIds: ['w_hima', 'w_hanashi', 'w_kiku'],
  },
  {
    id: 'jjk_s01e01_c3_02',
    episodeId: 'jjk_s01e01',
    startSec: 544.1,
    endSec: 545.4,
    speakerJa: '虎杖悠仁',
    japanese: '興味ねぇし',
    reading: 'きょうみ ねぇし',
    korean: '관심 없거든.',
    wordIds: ['w_kyoumi'],
  },
  {
    id: 'jjk_s01e01_c3_03',
    episodeId: 'jjk_s01e01',
    startSec: 545.4,
    endSec: 549.3,
    speakerJa: '虎杖倭助',
    japanese: 'いいか、よく聞け。最後に言っておきたいことがある',
    reading: 'いいか、よく きけ。さいごに いっておきたい ことが ある',
    korean: '잘 들어라. 마지막으로 해 두고 싶은 말이 있다.',
    wordIds: ['w_kiku', 'w_saigo'],
  },
  {
    id: 'jjk_s01e01_c3_04',
    episodeId: 'jjk_s01e01',
    startSec: 549.3,
    endSec: 552.7,
    speakerJa: '虎杖悠仁',
    japanese: 'だから興味ねぇって',
    reading: 'だから きょうみ ねぇって',
    korean: '그러니까 관심 없다고.',
    wordIds: ['w_kyoumi'],
  },
  {
    id: 'jjk_s01e01_c3_05',
    episodeId: 'jjk_s01e01',
    startSec: 552.7,
    endSec: 556.6,
    speakerJa: '虎杖悠仁',
    japanese: 'じいちゃんさ、死ぬ前にカッコつけるのやめてくんない？',
    reading: 'じいちゃんさ、しぬまえに かっこつけるの やめてくんない？',
    korean: '할아버지, 죽기 전에 폼 잡는 거 그만해 줄래?',
    wordIds: ['w_shinu'],
  },
  {
    id: 'jjk_s01e01_c3_06',
    episodeId: 'jjk_s01e01',
    startSec: 556.6,
    endSec: 559.8,
    speakerJa: '虎杖倭助',
    japanese: '男はな、カッコつけて死にてぇんだ',
    reading: 'おとこはな、かっこつけて しにてぇんだ',
    korean: '남자는 말이다, 폼 잡고 죽고 싶은 법이야.',
    wordIds: ['w_otoko', 'w_shinu'],
  },
  {
    id: 'jjk_s01e01_c3_07',
    episodeId: 'jjk_s01e01',
    startSec: 559.8,
    endSec: 562.1,
    speakerJa: '虎杖倭助',
    japanese: '空気読め、クソ孫が',
    reading: 'くうき よめ、くそまごが',
    korean: '눈치 좀 챙겨라, 이 망할 손주 녀석.',
    wordIds: ['w_kuuki', 'w_mago'],
  },
  {
    id: 'jjk_s01e01_c4_01',
    episodeId: 'jjk_s01e01',
    startSec: 576.6,
    endSec: 582.2,
    speakerJa: '虎杖倭助',
    japanese: '悠仁、お前は強いから人を助けろ',
    reading: 'ゆうじ、おまえは つよいから ひとを たすけろ',
    korean: '유지, 너는 강하니까 사람을 도와라.',
    wordIds: ['w_tsuyoi', 'w_hito', 'w_tasukeru'],
  },
  {
    id: 'jjk_s01e01_c4_02',
    episodeId: 'jjk_s01e01',
    startSec: 582.2,
    endSec: 589.4,
    speakerJa: '虎杖倭助',
    japanese: '手の届く範囲でいい。救える奴は救っとけ。迷ってもいい、感謝されなくても気にするな',
    reading: 'ての とどく はんいで いい。すくえる やつは すくっとけ。まよっても いい、かんしゃ されなくても きに するな',
    korean: '손 닿는 데까지면 돼. 구할 수 있는 녀석은 구해 둬. 망설여도 돼, 고맙단 말 못 들어도 신경 쓰지 마.',
    wordIds: ['w_sukuu', 'w_mayou', 'w_kansha'],
  },
  {
    id: 'jjk_s01e01_c4_03',
    episodeId: 'jjk_s01e01',
    startSec: 589.4,
    endSec: 595.7,
    speakerJa: '虎杖倭助',
    japanese: 'とにかく一人でも多く助けてやれ。お前は大勢に囲まれて死ね',
    reading: 'とにかく ひとりでも おおく たすけてやれ。おまえは おおぜいに かこまれて しね',
    korean: '아무튼 한 명이라도 더 도와줘라. 너는 많은 사람들에게 둘러싸여 죽어라.',
    wordIds: ['w_tasukeru', 'w_oozei', 'w_kakomu'],
  },
  {
    id: 'jjk_s01e01_c4_04',
    episodeId: 'jjk_s01e01',
    startSec: 595.7,
    endSec: 600.0,
    speakerJa: '虎杖倭助',
    japanese: '俺みたいになるなよ',
    reading: 'おれみたいに なるなよ',
    korean: '나처럼 되지는 마라.',
    wordIds: ['w_ore'],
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

export function clipsOf(episodeId: string): Clip[] {
  return CLIPS.filter((clip) => clip.episodeId === episodeId)
}

// 회차 표시 '1기 1화'(03-2 제목 줄, 03-3 머리 칩, 03-11 제목).
export function episodeLabel(episode: Episode): string {
  return `${episode.season}기 ${episode.number}화`
}

// 학습 범위(클립 구간 또는 회차 전체 — endSec null) 안에서 시작하는 대사.
export function cuesBetween(episodeId: string, startSec: number, endSec: number | null): Cue[] {
  return cuesOf(episodeId).filter((cue) => {
    return cue.startSec >= startSec && (endSec === null || cue.startSec < endSec)
  })
}

// 단어 id 목록 → 단어(없는 id는 건너뛰고, 같은 단어는 한 번만).
export function findWords(wordIds: string[]): Word[] {
  const words: Word[] = []
  for (const wordId of wordIds) {
    const word = findWord(wordId)
    if (word !== undefined && !words.includes(word)) {
      words.push(word)
    }
  }
  return words
}
