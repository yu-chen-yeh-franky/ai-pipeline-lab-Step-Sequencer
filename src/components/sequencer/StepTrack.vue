<script setup lang="ts">
import MusicCell from './MusicCell.vue';

defineProps<{
  // 每一步的開關狀態,陣列長度即為步數
  steps: boolean[];
  // 目前播放位置(step 索引),未提供或超出範圍時不標示
  currentStep?: number;
  // 音軌名稱,用於顯示與無障礙標籤
  trackName?: string;
}>();

const emit = defineEmits<{
  // 某一步被點擊時上拋其索引,由父層決定要不要改變狀態
  'toggle-step': [stepIndex: number];
}>();
</script>

<template>
  <div
    role="group"
    :aria-label="trackName ?? '步進音軌'"
    class="flex items-center gap-3"
  >
    <span
      v-if="trackName"
      class="w-16 truncate text-sm font-medium text-gray-600"
      >{{ trackName }}</span
    >
    <ol class="flex list-none gap-1 p-0">
      <li
        v-for="(isOn, index) in steps"
        :key="index"
        class="rounded-lg p-0.5 transition-shadow"
        :class="index === currentStep ? 'ring-2 ring-amber-400' : ''"
        :aria-current="index === currentStep ? 'step' : undefined"
      >
        <MusicCell :is-on="isOn" @toggle="emit('toggle-step', index)" />
      </li>
    </ol>
  </div>
</template>
