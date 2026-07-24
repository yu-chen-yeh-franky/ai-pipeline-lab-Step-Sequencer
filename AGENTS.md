# AGENTS.md

## 溝通語言

- 一律使用繁體中文回答。

## 專案簡介

Vue 3 + TypeScript + Vite 專案，使用 Tailwind CSS v4、Pinia、Vue Router。

## 常用指令

```bash
npm run dev          # 啟動開發伺服器
npm run build        # 型別檢查 + 打包
npm run type-check   # vue-tsc 型別檢查
npm run test:unit    # Vitest 單元測試
npm run test:e2e     # Playwright E2E 測試
npm run lint         # oxlint + eslint（自動修復）
npm run format       # Prettier 格式化 src/
```

## 專案結構

```
src/
├── assets/       # 全域樣式（main.css 引入 Tailwind）與靜態資源
├── components/   # 可重用元件（含 __tests__/ 單元測試）
├── views/        # 路由頁面元件
├── router/       # Vue Router 設定
├── stores/       # Pinia stores
├── App.vue
└── main.ts
e2e/              # Playwright E2E 測試
```

## 開發慣例

- 元件使用 `<script setup lang="ts">` 的 Composition API 寫法。
- 樣式優先使用 Tailwind CSS utility class，避免自訂 CSS；Tailwind 為 v4（透過 `@tailwindcss/vite` plugin，無 tailwind.config 檔）。
- 匯入路徑使用 `@/` 別名指向 `src/`（例：`import MusicCell from '@/components/MusicCell.vue'`）。
- 元件檔名使用 PascalCase 多字命名（例：`MusicCell.vue`）。
- 提交前請確保 `npm run lint` 與 `npm run type-check` 通過。
