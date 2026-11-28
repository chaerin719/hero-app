/// <reference types="vitest/config" />
// Vite 설정: React, Tailwind, @/ 경로 별칭, Vitest(domain 단위 시험).
// 기준: design/architecture-decisions.md A1·F3.
import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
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
