<script setup lang="ts">
import { ref } from 'vue';

const props = withDefaults(
  defineProps<{
    // 初始 BPM 數值
    bpm: number;
    // BPM 下限
    min?: number;
    // BPM 上限
    max?: number;
    // 每次調整的間隔
    step?: number;
  }>(),
  {
    min: 40,
    max: 240,
    step: 1,
  },
);

function clamp(value: number) {
  return Math.min(props.max, Math.max(props.min, Math.round(value)));
}

const bpmState = ref(clamp(props.bpm));

function decrease() {
  bpmState.value = clamp(bpmState.value - props.step);
}

function increase() {
  bpmState.value = clamp(bpmState.value + props.step);
}

function onChange(event: Event) {
  const input = event.target as HTMLInputElement;
  const value = Number(input.value);
  if (!Number.isNaN(value) && input.value !== '') {
    bpmState.value = clamp(value);
  }
  // 輸入內容被夾限或無效時,把顯示值同步回目前狀態
  input.value = String(bpmState.value);
}

// 以拖曳把手垂直拖動調整 BPM:往上加、往下減
const isDragging = ref(false);
const dragStartY = ref(0);
const dragStartBpm = ref(0);

function onPointerDown(event: PointerEvent) {
  isDragging.value = true;
  dragStartY.value = event.clientY;
  dragStartBpm.value = bpmState.value;
  (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
}

function onPointerMove(event: PointerEvent) {
  if (!isDragging.value) return;
  // 每拖曳 2px 調整一個 step
  const deltaSteps = Math.round((dragStartY.value - event.clientY) / 2);
  bpmState.value = clamp(dragStartBpm.value + deltaSteps * props.step);
}

function onPointerUp() {
  isDragging.value = false;
}
</script>

<template>
  <div
    role="group"
    aria-label="BPM 控制器"
    class="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 shadow-sm"
  >
    <button
      type="button"
      aria-label="減少 BPM"
      :disabled="bpmState <= min"
      class="flex size-8 items-center justify-center rounded-md border border-gray-300 bg-gray-100 text-lg font-bold text-gray-600 transition-colors select-none hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
      @click="decrease"
    >
      −
    </button>
    <div class="flex flex-col items-center">
      <span
        class="cursor-ns-resize touch-none text-[10px] font-semibold tracking-widest text-gray-400 uppercase select-none"
        aria-hidden="true"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        >BPM</span
      >
      <input
        type="number"
        aria-label="BPM"
        :value="bpmState"
        :min="min"
        :max="max"
        :step="step"
        class="w-16 bg-transparent text-center text-xl font-bold text-gray-800 outline-none"
        @change="onChange"
      />
    </div>
    <button
      type="button"
      aria-label="增加 BPM"
      :disabled="bpmState >= max"
      class="flex size-8 items-center justify-center rounded-md border border-gray-300 bg-gray-100 text-lg font-bold text-gray-600 transition-colors select-none hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
      @click="increase"
    >
      +
    </button>
  </div>
</template>
