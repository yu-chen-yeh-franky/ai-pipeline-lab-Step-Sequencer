---
name: create-component
description: 建立新的 Vue 元件並放在 src/components/,同時生成對應的 Storybook stories 放在 src/stories/。當使用者要求「新增元件」、「建立 component」、「做一個新元件」時使用。
---

# 建立元件與對應的 Stories

依照本專案慣例建立新元件,元件與 stories 必須成對產生。

## 步驟

1. **確認元件名稱**:使用 PascalCase(例如 `MusicCell`)。若使用者沒有明確給名稱,依需求描述取一個貼切的名稱。

2. **建立元件檔案** `src/components/<Name>.vue`:
   - 使用 `<script setup lang="ts">`。
   - props 以 `defineProps<{ ... }>()` 的 TypeScript 泛型寫法宣告。
   - 樣式使用 Tailwind CSS utility class,直接寫在 template 的 class 上,不另開 `<style>` 區塊。
   - 注意無障礙(a11y):互動元素使用語意化標籤與正確的 aria 屬性(例如可切換按鈕用 `aria-pressed`)。

3. **建立 stories 檔案** `src/stories/<Name>.stories.ts`:
   - import 來源:
     - `import type { Meta, StoryObj } from '@storybook/vue3-vite';`
     - `import { expect, userEvent, within } from 'storybook/test';`(有互動測試時)
     - 元件從 `../components/<Name>.vue` 引入。
   - meta 的 `title` 使用 `'Main/<Name>'`,並用 `satisfies Meta<typeof <Name>>`。
   - 為每個 prop 設定 `argTypes` control 與預設 `args`。
   - 每個 story 使用 render function 寫法:

     ```ts
     export const Basic: Story = {
       render: (args) => ({
         components: { <Name> },
         setup() {
           return { args };
         },
         template: '<<Name> v-bind="args" />',
       }),
       args: { /* ... */ },
     };
     ```

   - 至少涵蓋元件的主要狀態各一個 story(例如開/關、有/無資料)。
   - 有互動行為的元件要加 `play` function,用 `within(canvasElement)` + `userEvent` + `expect` 驗證互動結果,並包含鍵盤操作的無障礙測試(參考 `src/stories/MusicCell.stories.ts` 的 `KeyboardToggle`)。
   - 程式碼註解使用繁體中文。

4. **加入總覽展示頁** [src/stories/Showcase.stories.ts](../../../src/stories/Showcase.stories.ts):
   - 在檔案上方的 `items` 陣列中新增一筆,讓新元件出現在 `Overview / 所有元件` 的 Gallery 展示頁:

     ```ts
     { title: '<Name>', component: markRaw(<Name>), props: { /* 示範用 props */ } },
     ```

   - 記得在檔案頂端 import 該元件。
   - 若元件有必填 props,務必在 `props` 帶上有意義的示範資料,避免渲染成空白。

5. **驗證**:執行 lint 確認沒有錯誤(例如 `npm run lint`);若專案的 Storybook 測試可執行,順便跑該元件的 stories 測試。

## 注意事項

- 三個部分缺一不可:元件檔、對應 stories、以及在 `Showcase.stories.ts` 註冊,少了任何一個都算未完成。
- 參考範例:[src/components/MusicCell.vue](../../src/components/MusicCell.vue) 與 [src/stories/MusicCell.stories.ts](../../src/stories/MusicCell.stories.ts)。