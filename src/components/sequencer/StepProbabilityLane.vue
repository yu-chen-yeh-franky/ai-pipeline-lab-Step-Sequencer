<script setup lang="ts">
import { ref } from 'vue';

const props = withDefaults(
  defineProps<{
    // 每一步的初始觸發機率(0–100),陣列長度即為步數
    probabilities: number[];
    // 每次鍵盤/拖曳調整的間隔
    step?: number;
  }>(),
  {
    step: 5,
  },
);

function clamp(value: number) {
  return Math.min(100, Math.max(0, Math.round(value)));
}

const probsState = ref(props.probabilities.map(clamp));

// 鍵盤調整:上/右增加、下/左減少,PageUp/PageDown 大幅調整,Home/End 直達 0/100
const deltaByKey: Record<string, number> = {
  ArrowUp: 1,
  ArrowRight: 1,
  ArrowDown: -1,
  ArrowLeft: -1,
  PageUp: 5,
  PageDown: -5,
};

function onKeydown(event: KeyboardEvent, index: number) {
  if (event.key === 'Home') {
    probsState.value[index] = 0;
  } else if (event.key === 'End') {
    probsState.value[index] = 100;
  } else {
    const delta = deltaByKey[event.key];
    if (delta === undefined) return;
    probsState.value[index] = clamp(
      (probsState.value[index] ?? 0) + delta * props.step,
    );
  }
  event.preventDefault();
}

// 垂直拖曳調整:往上加、往下減
const draggingIndex = ref<number | null>(null);
const dragStartY = ref(0);
const dragStartValue = ref(0);

function onPointerDown(event: PointerEvent, index: number) {
  draggingIndex.value = index;
  dragStartY.value = event.clientY;
  dragStartValue.value = probsState.value[index] ?? 0;
  (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
}

function onPointerMove(event: PointerEvent, index: number) {
  if (draggingIndex.value !== index) return;
  // 每拖曳 2px 調整一個 step
  const deltaSteps = Math.round((dragStartY.value - event.clientY) / 2);
  probsState.value[index] = clamp(dragStartValue.value + deltaSteps * props.step);
}

function onPointerUp() {
  draggingIndex.value = null;
}
</script>

<template>
  <div role="group" aria-label="步進觸發機率" class="inline-flex items-end gap-1">
    <div
      v-for="(prob, index) in probsState"
      :key="index"
      class="flex flex-col items-center gap-1"
    >
      <!-- 單格機率:以 role="slider" 提供無障礙語意,可鍵盤與拖曳調整 -->
      <div
        role="slider"
        :aria-label="`第 ${index + 1} 步機率`"
        tabindex="0"
        :aria-valuemin="0"
        :aria-valuemax="100"
        :aria-valuenow="prob"
        :aria-valuetext="`${prob}%`"
        class="relative h-24 w-5 cursor-ns-resize touch-none overflow-hidden rounded bg-gray-200 outline-none select-none focus-visible:ring-2 focus-visible:ring-indigo-400"
        @keydown="onKeydown($event, index)"
        @pointerdown="onPointerDown($event, index)"
        @pointermove="onPointerMove($event, index)"
        @pointerup="onPointerUp"
      >
        <!-- 機率填充:由底部往上 -->
        <div
          class="absolute inset-x-0 bottom-0 bg-indigo-400 transition-[height]"
          :style="{ height: `${prob}%` }"
          aria-hidden="true"
        ></div>
      </div>
      <!-- 步序與機率數值 -->
      <span
        class="text-[10px] font-semibold text-gray-500 tabular-nums select-none"
        aria-hidden="true"
        >{{ prob }}</span
      >
    </div>
  </div>
</template>
