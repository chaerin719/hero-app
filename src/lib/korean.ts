// 한국어 조사 붙이기: 받침 유무로 '와/과'·'이/가' 등을 고른다. 이름이 바뀌어도 문장이 맞게(03-10 '고죠와').

const HANGUL_START = 0xac00
const HANGUL_END = 0xd7a3
const FINAL_CONSONANT_COUNT = 28

function hasFinalConsonant(word: string): boolean {
  const last = word.charCodeAt(word.length - 1)
  if (Number.isNaN(last) || last < HANGUL_START || last > HANGUL_END) {
    return false
  }
  return (last - HANGUL_START) % FINAL_CONSONANT_COUNT !== 0
}

export function withParticle(word: string, afterVowel: string, afterConsonant: string): string {
  if (hasFinalConsonant(word)) {
    return `${word}${afterConsonant}`
  }
  return `${word}${afterVowel}`
}
