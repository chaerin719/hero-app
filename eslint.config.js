// ESLint 설정: 타입스크립트 규칙 + 층 의존 방향(경계 규칙).
// 기준: design/architecture-decisions.md A2·F2.
// 의존 방향: app → features → (data, lib, components/ui) → domain. domain은 아무것도 import하지 않는다.
// 다른 폴더는 반드시 '@/' 별칭으로 import한다(상대 경로 '../'는 금지) — 그래야 아래 규칙이 경로 문자열로 검사된다.
import js from '@eslint/js'
import reactHooks from 'eslint-plugin-react-hooks'
import globals from 'globals'
import tseslint from 'typescript-eslint'

const PARENT_RELATIVE = { group: ['../*', '../**'], message: "다른 폴더는 '@/' 별칭으로 import한다." }

function forbid(groups, message) {
  return {
    rules: {
      'no-restricted-imports': ['error', { patterns: [PARENT_RELATIVE, { group: groups, message }] }],
    },
  }
}

export default tseslint.config(
  { ignores: ['dist', 'node_modules', 'public'] },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    languageOptions: {
      ecmaVersion: 2023,
      globals: globals.browser,
    },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
      'no-restricted-imports': ['error', { patterns: [PARENT_RELATIVE] }],
    },
  },
  {
    files: ['src/domain/**'],
    ...forbid(['@/*', 'react', 'react-*', 'zustand', 'zustand/*'], 'domain은 순수 함수만 둔다(다른 층·라이브러리 import 금지).'),
  },
  {
    files: ['src/data/**'],
    ...forbid(['@/app/*', '@/features/*', '@/lib/*', '@/components/*'], 'data는 domain만 import한다.'),
  },
  {
    files: ['src/lib/**'],
    ...forbid(['@/app/*', '@/features/*', '@/components/*'], 'lib는 domain·data만 import한다.'),
  },
  {
    files: ['src/components/**'],
    ...forbid(['@/app/*', '@/features/*', '@/lib/*', '@/data/*'], '공통 UI는 화면·저장소를 모른다.'),
  },
  {
    // Vite 서버 미들웨어(Node). '@/' 별칭이 없는 Node 쪽이라 src의 domain·data만 상대 경로로 불러온다.
    files: ['server/**'],
    languageOptions: { globals: globals.node },
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['../src/app/*', '../src/features/*', '../src/lib/*', '../src/components/*'], message: 'server는 src의 domain·data만 import한다.' },
          ],
        },
      ],
    },
  },
  {
    files: ['src/features/**'],
    ...forbid(['@/app/*', '@/features/*'], "features 사이 import 금지. 같은 기능 안에서는 './'를 쓴다."),
  },
)
