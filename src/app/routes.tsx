// 경로 표: 명세 09.4 경로(React Router 문법) ↔ 화면. 모달 화면은 경로 없이 각 화면 안에서 띄운다.
// 기준: 명세 03장 화면 45개, 09.4, design/plan.md 8절 4-3.
// 모달·상태 화면 위치: 01-5(닉네임 화면 상태) · 01-6·02-2·02-3(홈) · 02-4~02-6(홈 레벨별 배경) · 03-8·03-9(목록 화면) ·
// 03-4(영상 화면 탭) · 07-2 선택 패널·07-3 작품/캐릭터 패널·07-5 변경 확인(각 화면 상태) · 04-3~04-6(복습 카드 화면 상태 — 오늘의 복습 /review/today/play, 저장함 복습 /review/practice) · 05-3(AppShell 전역) · 06-3~06-5(채팅방 상태) · 06-6·06-7(채팅 목록·채팅방 — 이용권이 없을 때).

import { createBrowserRouter, Navigate } from 'react-router'
import { ChatListPage } from '@/features/chat/ChatListPage'
import { ChatRoomPage } from '@/features/chat/ChatRoomPage'
import { HomePage } from '@/features/home/HomePage'
import { ClipListPage } from '@/features/learning/ClipListPage'
import { EpisodePage } from '@/features/learning/EpisodePage'
import { LearnPage } from '@/features/learning/LearnPage'
import { ResultPage } from '@/features/learning/ResultPage'
import { ScriptListPage } from '@/features/learning/ScriptListPage'
import { SessionPage } from '@/features/learning/SessionPage'
import { LearningSettingsPage } from '@/features/mypage/LearningSettingsPage'
import { MyPage } from '@/features/mypage/MyPage'
import { NotificationsPage } from '@/features/mypage/NotificationsPage'
import { PricingPage } from '@/features/mypage/PricingPage'
import { SubscriptionPage } from '@/features/mypage/SubscriptionPage'
import { AnimeSelectPage } from '@/features/onboarding/AnimeSelectPage'
import { CharacterSelectPage } from '@/features/onboarding/CharacterSelectPage'
import { NicknamePage } from '@/features/onboarding/NicknamePage'
import { StartPage } from '@/features/onboarding/StartPage'
import { ContributionPage } from '@/features/ranking/ContributionPage'
import { RankingPage } from '@/features/ranking/RankingPage'
import { ReviewHomePage } from '@/features/review/ReviewHomePage'
import { PracticeReviewPage } from '@/features/review/PracticeReviewPage'
import { SavedAnimePage } from '@/features/review/SavedAnimePage'
import { SavedEpisodePage } from '@/features/review/SavedEpisodePage'
import { TodayReviewPage } from '@/features/review/TodayReviewPage'
import { TodayReviewPlayPage } from '@/features/review/TodayReviewPlayPage'
import { PATHS } from '@/lib/paths'
import { AppShell } from './AppShell'
import { PreparePage } from './PreparePage'
import { TabLayout } from './TabLayout'

export const router = createBrowserRouter([
  {
    element: <AppShell />,
    children: [
      { path: PATHS.start, element: <StartPage /> },
      { path: PATHS.anime, element: <AnimeSelectPage /> },
      { path: PATHS.character, element: <CharacterSelectPage /> },
      { path: PATHS.nickname, element: <NicknamePage /> },
      {
        element: <TabLayout />,
        children: [
          { path: PATHS.home, element: <HomePage /> },
          { path: PATHS.learn, element: <LearnPage /> },
          { path: PATHS.video, element: <EpisodePage /> },
          { path: PATHS.clips, element: <ClipListPage /> },
          { path: PATHS.script, element: <ScriptListPage /> },
          { path: PATHS.review, element: <ReviewHomePage /> },
          { path: PATHS.reviewToday, element: <TodayReviewPage /> },
          { path: PATHS.savedAnime, element: <SavedAnimePage /> },
          { path: PATHS.savedEpisode, element: <SavedEpisodePage /> },
          { path: PATHS.ranking, element: <RankingPage /> },
          { path: PATHS.contribution, element: <ContributionPage /> },
          { path: PATHS.mypage, element: <MyPage /> },
        ],
      },
      { path: PATHS.session, element: <SessionPage /> },
      { path: PATHS.result, element: <ResultPage /> },
      { path: PATHS.reviewTodayPlay, element: <TodayReviewPlayPage /> },
      { path: PATHS.reviewPractice, element: <PracticeReviewPage /> },
      { path: PATHS.chat, element: <ChatListPage /> },
      { path: PATHS.chatRoom, element: <ChatRoomPage /> },
      { path: PATHS.notifications, element: <NotificationsPage /> },
      { path: PATHS.learningSettings, element: <LearningSettingsPage /> },
      { path: PATHS.subscription, element: <SubscriptionPage /> },
      { path: PATHS.pricing, element: <PricingPage /> },
      { path: PATHS.prepare, element: <PreparePage /> },
      { path: '*', element: <Navigate to={PATHS.start} replace /> },
    ],
  },
])
