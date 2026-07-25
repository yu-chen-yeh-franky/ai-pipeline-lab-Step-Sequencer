<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router';
import DefaultLayout from './layouts/DefaultLayout.vue';
</script>

<template>
  <DefaultLayout>
    <template #sidebar>
      <!-- 設計變體比較用 -->
      <div>
        <RouterLink to="/variants/sequencer/1">變體 1 — 擬物硬體</RouterLink>
      </div>
      <div>
        <RouterLink to="/variants/sequencer/2">變體 2 — 極簡排版</RouterLink>
      </div>
      <div>
        <RouterLink to="/variants/sequencer/3">變體 3 — 密集 DAW</RouterLink>
      </div>
      <div>
        <RouterLink to="/variants/sequencer/4">變體 4 — 新粗獷</RouterLink>
      </div>
      <div>
        <RouterLink to="/variants/sequencer/5">變體 5 — 觸控優先</RouterLink>
      </div>
      <div>
        <RouterLink to="/variants/sequencer/6">變體 6 — 卡片分區</RouterLink>
      </div>
      <div>
        <RouterLink to="/variants/sequencer/7">變體 7 — 暗色霓虹</RouterLink>
      </div>
      <div>
        <RouterLink to="/variants/sequencer/8">變體 8 — 玻璃擬態</RouterLink>
      </div>
      <div>
        <RouterLink to="/variants/sequencer/9">變體 9 — 終端機</RouterLink>
      </div>
      <div>
        <RouterLink to="/variants/sequencer/10">變體 10 — Y2K 視窗</RouterLink>
      </div>
      <div>
        <RouterLink to="/variants/sequencer/11">變體 11 — 包浩斯</RouterLink>
      </div>
      <div>
        <RouterLink to="/variants/sequencer/12">變體 12 — 資料矩陣</RouterLink>
      </div>
      <div>
        <RouterLink to="/variants/sequencer/13">變體 13 — 玩具化</RouterLink>
      </div>
    </template>

    <RouterView />
  </DefaultLayout>
</template>

<style scoped></style>
