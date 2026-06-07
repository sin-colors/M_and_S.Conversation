// import js from '@eslint/js'
// import globals from 'globals'
// import reactHooks from 'eslint-plugin-react-hooks'
// import reactRefresh from 'eslint-plugin-react-refresh'
// import tseslint from 'typescript-eslint'
// import { defineConfig, globalIgnores } from 'eslint/config'

// export default defineConfig([
//   globalIgnores(['dist']),
//   {
//     files: ['**/*.{ts,tsx}'],
//     extends: [
//       js.configs.recommended,
//       tseslint.configs.recommended,
//       reactHooks.configs.flat.recommended,
//       reactRefresh.configs.vite,
//     ],
//     languageOptions: {
//       globals: globals.browser,
//     },
//   },
// ])

import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";

export default tseslint.config(
  // 全体で無視するフォルダ
  { ignores: ["**/dist", "**/node_modules"] },

  // 1. プロジェクト全体の基本設定 (Frontend, Backend, Shared 共通)
  js.configs.recommended,
  ...tseslint.configs.recommended,

  // 2. Frontend (React) 専用の設定
  {
    // frontend フォルダ配下のファイルだけに適用
    files: ["packages/frontend/**/*.{ts,tsx}"],
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    languageOptions: {
      // ブラウザ固有のグローバル変数 (window, documentなど) を許可
      globals: globals.browser,
    },
    rules: {
      // react-hooks の推奨ルールを適用
      ...reactHooks.configs.recommended.rules,
      // react-refresh の Vite 用ルールを適用
      "react-refresh/only-export-components": [
        "warn",
        { allowConstantExport: true },
      ],
    },
  },

  // 3. Backend (Hono / Node.js) 専用の設定
  {
    // backend フォルダ配下のファイルだけに適用
    files: ["packages/backend/**/*.ts"],
    languageOptions: {
      // Node.js 固有のグローバル変数 (process, __dirnameなど) を許可
      globals: globals.node,
    },
    rules: {
      // 必要に応じて Backend 用のルールを追加（例: console.log を許可するなど）
      "no-console": "off",
    },
  },
);
