<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router';
import DefaultLayout from './layouts/DefaultLayout.vue';
</script>

<template>
  <DefaultLayout>
    <template #sidebar>
      <div>
        <RouterLink to="/">Home</RouterLink>
      </div>
      <div>
        <RouterLink to="/sequencer">Sequencer</RouterLink>
      </div>
      <div>
        <RouterLink to="/about">About</RouterLink>
      </div>
    </template>

    <RouterView />
  </DefaultLayout>
</template>

<style scoped></style>
