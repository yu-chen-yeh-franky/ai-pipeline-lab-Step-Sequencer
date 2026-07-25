<script setup lang="ts">
import { computed, ref } from 'vue';

const props = withDefaults(
  defineProps<{
    // BPM 下限
    min?: number;
    // BPM 上限
    max?: number;
    // 連續打拍的最大間隔(毫秒),超過則重新開始測量
    resetTimeout?: number;
    // 計算平均時最多參考的打拍數
    maxTaps?: number;
  }>(),
  {
    min: 20,
    max: 300,
    resetTimeout: 2000,
    maxTaps: 8,
  },
);

// 記錄最近幾次打拍的時間戳(毫秒)
const taps = ref<number[]>([]);
const bpm = ref<number | null>(null);

// 顯示用文字:尚未取得足夠打拍時以「--」呈現
const display = computed(() => (bpm.value === null ? '--' : String(bpm.value)));

function clampBpm(value: number) {
  return Math.min(props.max, Math.max(props.min, Math.round(value)));
}

function tap() {
  const now =
    typeof performance !== 'undefined' ? performance.now() : Date.now();
  const last = taps.value.at(-1);

  // 距離上次打拍過久則視為重新開始
  if (last !== undefined && now - last > props.resetTimeout) {
    taps.value = [now];
    bpm.value = null;
    return;
  }

  taps.value.push(now);
  // 僅保留最近 maxTaps 次打拍以反映當下速度
  if (taps.value.length > props.maxTaps) {
    taps.value = taps.value.slice(-props.maxTaps);
  }

  // 至少要兩次打拍才能計算間隔
  if (taps.value.length < 2) {
    bpm.value = null;
    return;
  }

  // 以相鄰打拍間隔的平均值換算 BPM
  const first = taps.value[0]!;
  const avgInterval = (now - first) / (taps.value.length - 1);
  bpm.value = clampBpm(60000 / avgInterval);
}

function reset() {
  taps.value = [];
  bpm.value = null;
}
</script>

<template>
  <div
    role="group"
    aria-label="打拍測速"
    class="inline-flex flex-col items-center gap-3 rounded-lg border border-gray-300 bg-white px-4 py-3 shadow-sm"
  >
    <!-- 即時顯示計算出的 BPM -->
    <div class="flex items-baseline gap-1" aria-live="polite">
      <output class="text-3xl font-bold text-gray-800 tabular-nums">{{
        display
      }}</output>
      <span
        class="text-[10px] font-semibold tracking-widest text-gray-400 uppercase select-none"
        >BPM</span
      >
    </div>

    <!-- 打拍按鈕:每次點擊記錄一次拍點 -->
    <button
      type="button"
      aria-label="打拍"
      class="flex size-20 items-center justify-center rounded-full border-2 border-emerald-500 bg-emerald-400 text-lg font-bold text-white transition-transform select-none hover:bg-emerald-500 active:scale-95"
      @click="tap"
    >
      TAP
    </button>

    <!-- 清除已記錄的拍點 -->
    <button
      type="button"
      class="rounded border border-gray-300 bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600 transition-colors select-none hover:bg-gray-200"
      @click="reset"
    >
      清除
    </button>
  </div>
</template>
