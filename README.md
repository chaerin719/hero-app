# hero-app

애니 캐릭터 기반 일본어 학습 웹앱.

## 사전 요구 사항

- Node.js 22 이상: [nodejs.org](https://nodejs.org) LTS 설치
- Git: [git-scm.com](https://git-scm.com) 설치 (Mac은 첫 `git` 실행 시 설치 안내)

## 실행 방법

> **폴더 경로에 한글 금지.** 한글이 들어간 경로에서는 실행 도중 강제 종료됨.

1. `git clone https://github.com/chaerin719/hero-app.git` : 저장소 복제
2. `cd hero-app` : 저장소 폴더로 이동
3. `mkdir public/media` : 영상 폴더 생성
4. `public/media` 폴더에 `jjk_s01e01_720p.mp4` 배치
5. `npm install` : 필요한 라이브러리 설치
6. `.env.example`을 `.env`로 복사하고 `GEMINI_API_KEY`에 Gemini API 키 입력 (없으면 채팅 자유 입력은 준비된 안내 문장으로 응답)
7. `npm run dev` : 개발 서버 실행
8. 터미널에 표시된 주소(예: `http://localhost:5173`) 접속

## 발표 당일

준비 절차: [PRESENTATION.md](PRESENTATION.md)
