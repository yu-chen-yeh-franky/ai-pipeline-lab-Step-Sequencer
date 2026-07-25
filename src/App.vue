<script setup lang="ts">
import { computed } from 'vue';
import { RouterLink, RouterView, useRoute } from 'vue-router';
import DefaultLayout from './layouts/DefaultLayout.vue';

const route = useRoute();

// 側欄選單資料化:版面只寫一次,要增減變體時改這個陣列就好
const variants = [
  { no: 1, title: '擬物硬體', desc: 'Skeuomorphic' },
  { no: 2, title: '極簡排版', desc: 'Minimal' },
  { no: 3, title: '密集 DAW', desc: 'Dense DAW' },
  { no: 4, title: '新粗獷', desc: 'Neo-brutalism' },
  { no: 5, title: '觸控優先', desc: 'Touch first' },
  { no: 6, title: '卡片分區', desc: 'Card sections' },
  { no: 7, title: '暗色霓虹', desc: 'Neon dark' },
  { no: 8, title: '玻璃擬態', desc: 'Glassmorphism' },
  { no: 9, title: '終端機', desc: 'Terminal' },
  { no: 10, title: 'Y2K 視窗', desc: 'Y2K window' },
  { no: 11, title: '包浩斯', desc: 'Bauhaus' },
  { no: 12, title: '資料矩陣', desc: 'Data matrix' },
  { no: 13, title: '玩具化', desc: 'Toy-like' },
];

// header 右側顯示目前看的是哪一個變體;不在變體頁時就不顯示
const currentVariant = computed(() => {
  const match = /^\/variants\/sequencer\/(\d+)$/.exec(route.path);
  if (!match) return null;
  return variants.find((v) => v.no === Number(match[1])) ?? null;
});
</script>

<template>
  <DefaultLayout>
    <template #header>
      <!-- 左邊品牌、右邊目前變體 -->
      <RouterLink class="brand" to="/sequencer">
        <span class="brand-mark" aria-hidden="true">♫</span>
        <span class="brand-text">
          <span class="brand-name">YU CHEN YEH - Franky</span>
          <span class="brand-sub">Sequencer Lab</span>
        </span>
      </RouterLink>

      <span v-if="currentVariant" class="crumb">
        <span class="crumb-no">{{ currentVariant.no }}</span>
        <span class="crumb-title">{{ currentVariant.title }}</span>
        <span class="crumb-desc">{{ currentVariant.desc }}</span>
      </span>
    </template>

    <template #sidebar>
      <!-- 設計變體比較用;最上面先放沒有套任何變體的原始版本當基準 -->
      <nav class="nav" aria-label="頁面導覽">
        <p class="nav-title">基準</p>

        <ul class="nav-list">
          <li>
            <RouterLink class="nav-item is-origin" to="/sequencer">
              <span class="nav-badge">原</span>
              <span class="nav-text">
                <span class="nav-label">原始版本</span>
                <span class="nav-desc">Original</span>
              </span>
            </RouterLink>
          </li>
        </ul>

        <p class="nav-title nav-title-gap">設計變體</p>

        <ul class="nav-list">
          <li v-for="v in variants" :key="v.no">
            <RouterLink class="nav-item" :to="`/variants/sequencer/${v.no}`">
              <span class="nav-badge">{{ v.no }}</span>
              <span class="nav-text">
                <span class="nav-label">{{ v.title }}</span>
                <span class="nav-desc">{{ v.desc }}</span>
              </span>
            </RouterLink>
          </li>
        </ul>
      </nav>
    </template>

    <RouterView />
  </DefaultLayout>
</template>

<style scoped>
/* ---- header ---- */
.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  border-radius: 8px;
}

.brand:focus-visible {
  outline: 2px solid #4f46e5;
  outline-offset: 3px;
}

.brand-mark {
  flex: 0 0 30px;
  height: 30px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 9px;
  background: linear-gradient(135deg, #6366f1, #4f46e5);
  color: #fff;
  font-size: 15px;
  line-height: 1;
}

.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
}

.brand-name {
  font-size: 14px;
  font-weight: 600;
  color: #111827;
}

.brand-sub {
  font-size: 11px;
  letter-spacing: 0.04em;
  color: #9ca3af;
}

.crumb {
  min-width: 0; /* 讓下面的 ellipsis 生效 */
  margin-left: auto; /* 推到 header 最右邊 */
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 5px 10px 5px 6px;
  border: 1px solid #e5e7eb;
  border-radius: 999px;
  background: #f9fafb;
}

.crumb-no {
  flex: 0 0 20px;
  height: 20px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  background: #4f46e5;
  color: #fff;
  font-size: 11px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.crumb-title {
  font-size: 13px;
  font-weight: 500;
  color: #374151;
  white-space: nowrap;
}

.crumb-desc {
  font-size: 12px;
  color: #9ca3af;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 手機版空間不夠,英文說明和品牌副標先收起來 */
@media (max-width: 768px) {
  .brand-sub,
  .crumb-desc {
    display: none;
  }
}

/* ---- sidebar ---- */
.nav {
  padding: 16px 12px;
}

.nav-title {
  margin: 0 0 10px 8px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #9ca3af;
}

/* 第二段標題(設計變體)要和上面的基準區塊拉開距離 */
.nav-title-gap {
  margin-top: 18px;
}

.nav-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 8px;
  text-decoration: none;
  color: #374151;
  /* 左側那條 active 指示線平常是透明的,選中才亮起來 */
  border-left: 2px solid transparent;
  transition:
    background-color 0.15s ease,
    color 0.15s ease;
}

.nav-item:hover {
  background: #f3f4f6;
  color: #111827;
}

.nav-item:focus-visible {
  outline: 2px solid #4f46e5;
  outline-offset: 1px;
}

.nav-badge {
  flex: 0 0 24px; /* 固定寬度,兩位數的 10~13 才不會把文字推歪 */
  height: 24px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  background: #eef2ff;
  color: #4f46e5;
  font-size: 12px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.nav-text {
  min-width: 0; /* 讓底下的 ellipsis 生效 */
  display: flex;
  flex-direction: column;
  line-height: 1.25;
}

.nav-label {
  font-size: 14px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.nav-desc {
  font-size: 11px;
  color: #9ca3af;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* vue-router 會自動掛上 router-link-active */
.nav-item.router-link-active {
  background: #eef2ff;
  border-left-color: #4f46e5;
  color: #3730a3;
  font-weight: 500;
}

.nav-item.router-link-active .nav-badge {
  background: #4f46e5;
  color: #fff;
}

.nav-item.router-link-active .nav-desc {
  color: #818cf8;
}
</style>
