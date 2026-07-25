<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    // 目前 RMS 電平(分貝)
    rms?: number;
    // 目前峰值電平(分貝),用於峰值保持標線
    peak?: number;
    // 電平表底部對應的最小分貝值
    min?: number;
    // 電平表頂部對應的最大分貝值
    max?: number;
    // 觸發削波警示的分貝門檻
    clipThreshold?: number;
  }>(),
  {
    rms: -60,
    peak: -60,
    min: -60,
    max: 0,
    clipThreshold: 0,
  },
);

// 將分貝值換算為 0–100 的填充百分比
function toPercent(db: number) {
  const ratio = (db - props.min) / (props.max - props.min);
  return Math.min(100, Math.max(0, ratio * 100));
}

const rmsPercent = computed(() => toPercent(props.rms));
const peakPercent = computed(() => toPercent(props.peak));

// 峰值達到或超過門檻即視為削波
const isClipping = computed(() => props.peak >= props.clipThreshold);

// 峰值顯示文字:達下限時以 -∞ 呈現
const peakLabel = computed(() =>
  props.peak <= props.min ? '-∞' : props.peak.toFixed(1),
);
</script>

<template>
  <div
    class="inline-flex flex-col items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-3 shadow-sm"
  >
    <!-- 削波警示燈:超過門檻時亮紅並朗讀 -->
    <div
      aria-live="assertive"
      class="w-full rounded px-2 py-0.5 text-center text-[10px] font-bold tracking-widest uppercase transition-colors select-none"
      :class="isClipping ? 'bg-red-500 text-white' : 'bg-gray-100 text-gray-400'"
    >
      <span v-if="isClipping">Clip</span>
      <span v-else class="opacity-60">OK</span>
    </div>

    <!-- 電平柱:以 role="meter" 表達 RMS 電平,峰值以標線呈現 -->
    <div
      role="meter"
      aria-label="電平"
      :aria-valuemin="min"
      :aria-valuemax="max"
      :aria-valuenow="Math.round(rms)"
      :aria-valuetext="`RMS ${rms.toFixed(1)} dB`"
      class="relative h-40 w-6 overflow-hidden rounded bg-gray-200"
    >
      <!-- RMS 填充:由底部往上,依電平轉為色階 -->
      <div
        class="absolute inset-x-0 bottom-0 transition-[height]"
        :class="
          isClipping
            ? 'bg-red-500'
            : rmsPercent > 80
              ? 'bg-amber-400'
              : 'bg-emerald-400'
        "
        :style="{ height: `${rmsPercent}%` }"
        aria-hidden="true"
      ></div>

      <!-- 峰值保持標線 -->
      <div
        class="absolute inset-x-0 h-0.5 bg-gray-800"
        :style="{ bottom: `${peakPercent}%` }"
        aria-hidden="true"
      ></div>
    </div>

    <!-- 峰值數值 -->
    <output aria-hidden="true" class="text-xs font-bold text-gray-800 tabular-nums"
      >{{ peakLabel }} dB</output
    >
  </div>
</template>
