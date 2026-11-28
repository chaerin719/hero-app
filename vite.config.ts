/// <reference types="vitest/config" />
// Vite 설정: React, Tailwind, 채팅 LLM 미들웨어 /api/chat(dev·preview), @/ 경로 별칭, Vitest(domain 단위 시험).
// 기준: design/architecture-decisions.md A1·E2·F3.
import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { chatApiPlugin } from './server/chatApi.ts'

export default defineConfig({
  plugins: [react(), tailwindcss(), chatApiPlugin()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
    // 이 PC는 메모리가 적어 병렬 워커가 죽는다. 시험 파일을 한 워커에서 차례로 돌린다.
    fileParallelism: false,
  },
})
