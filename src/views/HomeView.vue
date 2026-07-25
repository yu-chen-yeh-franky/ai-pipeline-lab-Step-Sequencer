<script setup lang="ts">
import { ref } from 'vue';

import MusicCell from '../components/sequencer/MusicCell.vue';

// MusicCell 已受控化,開關狀態由使用它的頁面保存
const isOn = ref(false);
</script>

<template>
  <MusicCell :is-on="isOn" @toggle="isOn = !isOn"></MusicCell>
</template>
