<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router';
import DefaultLayout from './layouts/DefaultLayout.vue';
</script>

<template>
  <DefaultLayout>
    <template #sidebar>
      <div>
        <RouterLink to="/about">About</RouterLink>
      </div>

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
    </template>

    <RouterView />
  </DefaultLayout>
</template>

<style scoped></style>
