<script setup lang="ts">
import { ref } from 'vue';

const props = withDefaults(
  defineProps<{
    // 初始閘門長度(每步音符延續比例,0–100%)
    gate: number;
    // 標籤,同時作為無障礙名稱
    label?: string;
  }>(),
  {
    label: '閘門長度',
  },
);

function clamp(value: number) {
  return Math.min(100, Math.max(0, Math.round(value)));
}

const gateState = ref(clamp(props.gate));

function onInput(event: Event) {
  gateState.value = Number((event.target as HTMLInputElement).value);
}
</script>

<template>
  <div
    class="inline-flex w-64 flex-col gap-2 rounded-lg border border-gray-300 bg-white px-4 py-3 shadow-sm"
  >
    <!-- 標籤與即時數值 -->
    <div class="flex items-baseline justify-between">
      <span
        class="text-[10px] font-semibold tracking-widest text-gray-400 uppercase select-none"
        >{{ label }}</span
      >
      <!-- 即時顯示目前數值;滑桿本身已朗讀數值,這裡對讀屏器隱藏避免重複 -->
      <output aria-hidden="true" class="text-sm font-bold text-gray-800 tabular-nums"
        >{{ gateState }}%</output
      >
    </div>

    <!-- 音符延續視覺化:整條為一個步長,填充部分代表音符延續比例 -->
    <div
      class="relative h-4 overflow-hidden rounded bg-gray-200"
      aria-hidden="true"
    >
      <div
        class="absolute inset-y-0 left-0 bg-teal-400 transition-[width]"
        :style="{ width: `${gateState}%` }"
      ></div>
    </div>

    <!-- 水平滑桿 -->
    <input
      type="range"
      :aria-label="label"
      min="0"
      max="100"
      :value="gateState"
      :aria-valuetext="`${gateState}%`"
      class="w-full cursor-pointer accent-teal-500"
      @input="onInput"
    />
  </div>
</template>
