// 발음 듣기: 브라우저 음성 합성(Web Speech API, ja-JP)으로 일본어 문장을 읽는다. 앱 서버·키는 쓰지 않는다.
// 기기 안 음성(localService)을 먼저 고른다. 없으면 Chrome의 'Google 日本語'처럼 브라우저가 네트워크로 합성하는 음성을 쓴다.
// 기준: 명세 03-6(발음), 10장 음성(음원·권리 확인 전). 고객 음원이 오면 이 파일만 음원 재생으로 바꾼다.
// TODO(고객 콘텐츠 6): 발음 음원 또는 TTS 사용 승인.

export type SpeakResult = { kind: 'speaking' } | { kind: 'unsupported' }

function japaneseVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices().filter((voice) => voice.lang.replace('_', '-').startsWith('ja'))
  const onDevice = voices.find((voice) => voice.localService)
  if (onDevice !== undefined) {
    return onDevice
  }
  return voices[0]
}

export function speakJapanese(text: string): SpeakResult {
  if (!('speechSynthesis' in window)) {
    return { kind: 'unsupported' }
  }
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'ja-JP'
  utterance.rate = 0.9
  const voice = japaneseVoice()
  if (voice !== undefined) {
    utterance.voice = voice
  }
  window.speechSynthesis.cancel()
  window.speechSynthesis.speak(utterance)
  return { kind: 'speaking' }
}
