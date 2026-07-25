<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    // 取樣資料(值域 -1 到 1),長度即為取樣點數
    samples: number[];
    // 播放游標位置(0–1),未提供則不顯示
    playhead?: number;
    // 選取區間起點(0–1)
    selectionStart?: number;
    // 選取區間終點(0–1)
    selectionEnd?: number;
  }>(),
  {
    playhead: undefined,
    selectionStart: undefined,
    selectionEnd: undefined,
  },
);

// 繪圖區尺寸
const WIDTH = 300;
const HEIGHT = 80;
const MID = HEIGHT / 2;
const AMP = HEIGHT / 2 - 4;

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

// 波形折線:將取樣值對應到 SVG 座標
const polyline = computed(() => {
  const n = props.samples.length;
  if (n === 0) return '';
  return props.samples
    .map((sample, i) => {
      const x = n === 1 ? 0 : (i / (n - 1)) * WIDTH;
      const y = MID - Math.min(1, Math.max(-1, sample)) * AMP;
      return `${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(' ');
});

// 是否有有效的選取區間
const hasSelection = computed(
  () =>
    props.selectionStart !== undefined &&
    props.selectionEnd !== undefined &&
    props.selectionEnd > props.selectionStart,
);

const selectionRect = computed(() => {
  if (!hasSelection.value) return null;
  const start = clamp01(props.selectionStart!);
  const end = clamp01(props.selectionEnd!);
  return { x: start * WIDTH, width: (end - start) * WIDTH };
});

const playheadX = computed(() =>
  props.playhead === undefined ? null : clamp01(props.playhead) * WIDTH,
);

// 無障礙說明:描述播放位置與選取範圍
const caption = computed(() => {
  const parts: string[] = [];
  if (props.playhead !== undefined) {
    parts.push(`播放位置 ${Math.round(clamp01(props.playhead) * 100)}%`);
  }
  if (hasSelection.value) {
    parts.push(
      `選取 ${Math.round(clamp01(props.selectionStart!) * 100)}%–${Math.round(
        clamp01(props.selectionEnd!) * 100,
      )}%`,
    );
  }
  return parts.length > 0 ? parts.join(',') : '波形';
});
</script>

<template>
  <div
    class="inline-flex flex-col gap-1 rounded-lg border border-gray-300 bg-white px-3 py-2 shadow-sm"
  >
    <svg
      :viewBox="`0 0 ${WIDTH} ${HEIGHT}`"
      class="w-72 rounded bg-gray-900"
      role="img"
      :aria-label="caption"
    >
      <!-- 選取區間 -->
      <rect
        v-if="selectionRect"
        :x="selectionRect.x"
        y="0"
        :width="selectionRect.width"
        :height="HEIGHT"
        class="fill-sky-400/20"
      />
      <!-- 中線 -->
      <line
        x1="0"
        :y1="MID"
        :x2="WIDTH"
        :y2="MID"
        class="stroke-gray-700"
        stroke-width="1"
      />
      <!-- 波形 -->
      <polyline
        :points="polyline"
        class="fill-none stroke-emerald-400"
        stroke-width="1.5"
        stroke-linejoin="round"
      />
      <!-- 播放游標 -->
      <line
        v-if="playheadX !== null"
        :x1="playheadX"
        y1="0"
        :x2="playheadX"
        :y2="HEIGHT"
        class="stroke-amber-400"
        stroke-width="1.5"
      />
    </svg>

    <!-- 文字說明,供讀屏器與視覺同步 -->
    <output class="text-xs font-semibold text-gray-500 tabular-nums select-none">{{
      caption
    }}</output>
  </div>
</template>
