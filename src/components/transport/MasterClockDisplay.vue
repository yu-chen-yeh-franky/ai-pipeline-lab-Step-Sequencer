<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    // 目前小節(1 起算)
    bar?: number;
    // 目前拍(1 起算)
    beat?: number;
    // 目前 tick(0 起算)
    tick?: number;
    // 每拍的 tick 數,用於決定 tick 欄位補零位數
    ticksPerBeat?: number;
  }>(),
  {
    bar: 1,
    beat: 1,
    tick: 0,
    ticksPerBeat: 480,
  },
);

// tick 欄位補零位數(依每拍 tick 數的最大值決定)
const tickDigits = computed(() => String(props.ticksPerBeat - 1).length);

// 以 小節:拍:tick 格式呈現,小節補至三位、tick 依解析度補零
const formatted = computed(() => {
  const bar = String(props.bar).padStart(3, '0');
  const beat = String(props.beat);
  const tick = String(props.tick).padStart(tickDigits.value, '0');
  return `${bar}:${beat}:${tick}`;
});
</script>

<template>
  <div
    class="inline-flex flex-col items-center gap-1 rounded-lg border border-gray-300 bg-gray-900 px-4 py-3 shadow-sm"
  >
    <!-- 播放頭位置:以 role="timer" 表達即時時間資訊 -->
    <output
      role="timer"
      aria-label="播放頭位置"
      aria-live="off"
      class="font-mono text-2xl font-bold tracking-widest text-emerald-400 tabular-nums select-none"
      >{{ formatted }}</output
    >
    <!-- 欄位說明 -->
    <div
      class="flex gap-3 text-[10px] font-semibold tracking-widest text-gray-500 uppercase select-none"
      aria-hidden="true"
    >
      <span>小節</span>
      <span>拍</span>
      <span>Tick</span>
    </div>
  </div>
</template>
