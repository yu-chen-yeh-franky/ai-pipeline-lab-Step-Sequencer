<script setup lang="ts">
import { ref } from 'vue';

// 可選的樣式步數
type StepLength = 8 | 16 | 32 | 64;

const props = withDefaults(
  defineProps<{
    // 初始步數
    length?: StepLength;
  }>(),
  {
    length: 16,
  },
);

const OPTIONS: StepLength[] = [8, 16, 32, 64];

const selected = ref<StepLength>(props.length);
</script>

<template>
  <div
    role="radiogroup"
    aria-label="樣式步數"
    class="inline-flex flex-col gap-2 rounded-lg border border-gray-300 bg-white px-4 py-3 shadow-sm"
  >
    <span
      class="text-[10px] font-semibold tracking-widest text-gray-400 uppercase select-none"
      >樣式步數</span
    >

    <!-- 步數選項:以原生 radio 提供無障礙語意與方向鍵切換 -->
    <div class="flex gap-1.5">
      <label
        v-for="option in OPTIONS"
        :key="option"
        class="cursor-pointer rounded border px-3 py-1.5 text-sm font-semibold tabular-nums transition-colors select-none"
        :class="
          selected === option
            ? 'border-emerald-500 bg-emerald-400 text-white'
            : 'border-gray-300 bg-gray-100 text-gray-600 hover:bg-gray-200'
        "
      >
        <input
          v-model="selected"
          type="radio"
          name="pattern-length"
          :value="option"
          class="sr-only"
        />
        {{ option }}
      </label>
    </div>

    <!-- 即時反映目前步數 -->
    <output aria-live="polite" class="text-sm font-bold text-gray-800 select-none"
      >目前長度:{{ selected }} 步</output
    >
  </div>
</template>
