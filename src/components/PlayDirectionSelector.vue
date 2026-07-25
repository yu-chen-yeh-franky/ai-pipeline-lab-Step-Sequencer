<script setup lang="ts">
import { computed, ref } from 'vue';

// 播放方向模式
type Direction = 'forward' | 'reverse' | 'pingpong' | 'random';

const props = withDefaults(
  defineProps<{
    // 初始播放方向
    direction?: Direction;
  }>(),
  {
    direction: 'forward',
  },
);

// 各模式的顯示名稱與圖示
const OPTIONS: { value: Direction; label: string; icon: string }[] = [
  { value: 'forward', label: '順向', icon: '→' },
  { value: 'reverse', label: '反向', icon: '←' },
  { value: 'pingpong', label: '來回', icon: '⇄' },
  { value: 'random', label: '隨機', icon: '🔀' },
];

const selected = ref<Direction>(props.direction);

// 目前選中模式的顯示名稱
const currentLabel = computed(
  () => OPTIONS.find((option) => option.value === selected.value)?.label ?? '',
);
</script>

<template>
  <div
    role="radiogroup"
    aria-label="播放方向"
    class="inline-flex flex-col gap-2 rounded-lg border border-gray-300 bg-white px-4 py-3 shadow-sm"
  >
    <div class="flex gap-1.5">
      <label
        v-for="option in OPTIONS"
        :key="option.value"
        class="flex cursor-pointer flex-col items-center gap-1 rounded border px-3 py-1.5 text-xs font-semibold transition-colors select-none"
        :class="
          selected === option.value
            ? 'border-emerald-500 bg-emerald-400 text-white'
            : 'border-gray-300 bg-gray-100 text-gray-600 hover:bg-gray-200'
        "
      >
        <!-- 原生 radio 提供無障礙語意與方向鍵切換,視覺上隱藏 -->
        <input
          v-model="selected"
          type="radio"
          name="play-direction"
          :value="option.value"
          class="sr-only"
        />
        <span class="text-base" aria-hidden="true">{{ option.icon }}</span>
        <span>{{ option.label }}</span>
      </label>
    </div>

    <!-- 目前播放方向 -->
    <output aria-live="polite" class="text-sm font-bold text-gray-800 select-none"
      >目前:{{ currentLabel }}</output
    >
  </div>
</template>
