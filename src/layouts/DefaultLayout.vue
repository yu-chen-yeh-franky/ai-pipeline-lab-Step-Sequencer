<!-- DefaultLayout.vue -->
<script setup lang="ts">
import { ref } from 'vue';

// 手機版側欄的開關狀態。桌機版用不到(側欄一直都在),
// 只有在 max-width: 768px 以下才會靠這個 class 控制滑入/滑出。
const sidebarOpen = ref(false);

function toggleSidebar() {
  sidebarOpen.value = !sidebarOpen.value;
}
</script>

<template>
  <!--
    骨架公式:外層「直排」+ 內層「橫排」的雙層 flex
      .layout  → 直的 flex(header 在上,body 在下)
        .header→ 固定高度 56px
        .body  → 吃掉剩下的高度,再變成橫的 flex
          .sidebar → 固定寬度 240px
          .main    → 彈性吃掉剩下的寬度
  -->
  <div class="layout">
    <header class="header">
      <!-- 漢堡按鈕:只有手機版看得到(桌機用 CSS 隱藏),點了切換側欄 -->
      <button class="hamburger" type="button" aria-label="切換側欄" @click="toggleSidebar">
        ☰
      </button>
      <slot name="header">Logo / 使用者選單</slot>
    </header>

    <div class="body">
      <!-- 手機版展開時掛上 .open,讓側欄從左邊滑進來 -->
      <aside class="sidebar" :class="{ open: sidebarOpen }">
        <slot name="sidebar">導覽列</slot>
      </aside>

      <!-- 沒名字的預設插槽 = 主內容區 -->
      <main class="main"><slot /></main>
    </div>
  </div>
</template>

<style scoped>
.layout {
  height: 100dvh; /* 不要用 100vh,手機瀏覽器網址列會蓋到 */
  display: flex; /* ← 關鍵:父層要是 flex,底下的 flex:0 0 56px 才有效 */
  flex-direction: column; /* 直排:header 疊在 body 上面 */
}

.header {
  flex: 0 0 56px; /* 固定高度 56,不放大也不縮小 */
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 16px;
  background: #fff; /* sticky 時要有底色,否則內容會透上來 */
  border-bottom: 1px solid #e5e7eb;
  position: sticky;
  top: 0;
  z-index: 10;
}

.body {
  flex: 1; /* 吃掉 header 以下的所有高度 */
  display: flex; /* ← 關鍵:內層橫排,sidebar 和 main 才會並排 */
  min-height: 0; /* ← 常被漏掉的坑:少了它子元素的 overflow 會失效 */
}

.sidebar {
  flex: 0 0 240px; /* 固定寬度 240 */
  overflow-y: auto; /* 側欄內容太長時自己捲 */
  border-right: 1px solid #e5e7eb;
}

.main {
  flex: 1; /* 彈性吃掉剩下的寬度 */
  min-width: 0; /* 防止寬內容(表格、波形圖)把版面撐爆 */
  overflow-y: auto; /* 只讓主內容區捲動,header/sidebar 不動 */
}

/* 桌機版預設隱藏漢堡按鈕 */
.hamburger {
  display: none;
  border: 0;
  background: transparent;
  font-size: 20px;
  cursor: pointer;
}

/* ---- 手機版(≤768px):側欄變成蓋在內容上的抽屜 ---- */
@media (max-width: 768px) {
  .hamburger {
    display: inline-flex; /* 手機才顯示漢堡按鈕 */
  }
  .sidebar {
    position: fixed;
    inset: 56px auto 0 0; /* 從 header 下緣一路到底,靠左 */
    width: 240px; /* 固定寬度(fixed 脫離 flex,基底的 flex 寬度會失效) */
    max-width: 80vw; /* 小螢幕時不要蓋滿整個畫面 */
    z-index: 9;
    background: #fff;
    transform: translateX(-100%); /* 預設收起(移出畫面左側) */
    transition: transform 0.2s ease;
  }
  .sidebar.open {
    transform: none; /* 展開時滑回原位 */
  }
}
</style>
