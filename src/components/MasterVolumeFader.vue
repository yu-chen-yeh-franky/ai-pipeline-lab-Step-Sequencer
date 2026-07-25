<script setup lang="ts">
import { computed, ref } from 'vue';

const props = withDefaults(
  defineProps<{
    // 初始主音量(分貝 dB)
    volume: number;
    // 音量下限(dB)
    min?: number;
    // 音量上限(dB)
    max?: number;
    // 每次調整的間隔(dB)
    step?: number;
    // 推桿標籤,同時作為無障礙名稱
    label?: string;
  }>(),
  {
    min: -60,
    max: 6,
    step: 1,
    label: '主音量',
  },
);

function clamp(value: number) {
  return Math.min(props.max, Math.max(props.min, Math.round(value)));
}

const volumeState = ref(clamp(props.volume));

function onInput(event: Event) {
  volumeState.value = Number((event.target as HTMLInputElement).value);
}

// 顯示用文字:-Infinity 以「-∞」呈現,正值加上「+」號
const displayValue = computed(() => {
  if (volumeState.value <= props.min) return '-∞';
  const sign = volumeState.value > 0 ? '+' : '';
  return `${sign}${volumeState.value}`;
});

// 分貝刻度標記:平均取數個整數刻度供視覺參考
const ticks = computed(() => {
  const marks = [props.max, 0, -12, -24, -36, props.min];
  // 僅保留落在範圍內且不重複的刻度,並由大到小排序
  return [...new Set(marks.filter((db) => db <= props.max && db >= props.min))].sort(
    (a, b) => b - a,
  );
});
</script>

<template>
  <div
    class="inline-flex w-72 flex-col gap-2 rounded-lg border border-gray-300 bg-white px-4 py-3 shadow-sm"
  >
    <!-- 標籤與即時數值 -->
    <div class="flex items-baseline justify-between">
      <span
        class="text-[10px] font-semibold tracking-widest text-gray-400 uppercase select-none"
        >{{ label }}</span
      >
      <!-- 即時顯示目前數值;推桿本身已會朗讀數值,這裡對讀屏器隱藏避免重複 -->
      <output aria-hidden="true" class="text-sm font-bold text-gray-800 tabular-nums"
        >{{ displayValue }} dB</output
      >
    </div>

    <!-- 水平推桿本體 -->
    <input
      type="range"
      :aria-label="label"
      aria-orientation="horizontal"
      :min="min"
      :max="max"
      :step="step"
      :value="volumeState"
      :aria-valuetext="`${displayValue} dB`"
      class="w-full cursor-pointer accent-emerald-500"
      @input="onInput"
    />

    <!-- 分貝刻度 -->
    <div
      aria-hidden="true"
      class="flex justify-between text-[9px] font-semibold text-gray-400 tabular-nums select-none"
    >
      <span v-for="db in ticks" :key="db">{{ db > 0 ? `+${db}` : db }}</span>
    </div>
  </div>
</template>
