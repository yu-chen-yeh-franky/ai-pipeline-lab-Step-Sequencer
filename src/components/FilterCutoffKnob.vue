<script setup lang="ts">
import { computed, ref } from 'vue';

const props = withDefaults(
  defineProps<{
    // 初始截止頻率(Hz)
    cutoff?: number;
    // 初始共振量(0–100)
    resonance?: number;
    // 頻率下限(Hz)
    minFreq?: number;
    // 頻率上限(Hz)
    maxFreq?: number;
    // 旋鈕每次鍵盤/拖曳調整的位置間隔(0–100 刻度)
    step?: number;
  }>(),
  {
    cutoff: 1000,
    resonance: 20,
    minFreq: 20,
    maxFreq: 20000,
    step: 2,
  },
);

// 位置(0–100)與頻率的對數對應
function freqToPosition(hz: number) {
  const clamped = Math.min(props.maxFreq, Math.max(props.minFreq, hz));
  return (
    (100 * Math.log(clamped / props.minFreq)) /
    Math.log(props.maxFreq / props.minFreq)
  );
}

function positionToFreq(pos: number) {
  return props.minFreq * (props.maxFreq / props.minFreq) ** (pos / 100);
}

function clampPos(value: number) {
  return Math.min(100, Math.max(0, value));
}

function clampRes(value: number) {
  return Math.min(100, Math.max(0, Math.round(value)));
}

const position = ref(clampPos(freqToPosition(props.cutoff)));
const resonanceState = ref(clampRes(props.resonance));

// 目前頻率(Hz)
const frequency = computed(() => positionToFreq(position.value));

// 頻率顯示文字:1000Hz 以上以 kHz 呈現
const freqLabel = computed(() => {
  const hz = frequency.value;
  return hz >= 1000 ? `${(hz / 1000).toFixed(1)} kHz` : `${Math.round(hz)} Hz`;
});

// 旋鈕指針角度(-135° 到 135°)
const angle = computed(() => -135 + (position.value / 100) * 270);

// 鍵盤調整:上/右增加、下/左減少,PageUp/PageDown 大幅調整,Home/End 直達上下限
const deltaByKey: Record<string, number> = {
  ArrowUp: 1,
  ArrowRight: 1,
  ArrowDown: -1,
  ArrowLeft: -1,
  PageUp: 5,
  PageDown: -5,
};

function onKnobKeydown(event: KeyboardEvent) {
  if (event.key === 'Home') {
    position.value = 0;
  } else if (event.key === 'End') {
    position.value = 100;
  } else {
    const delta = deltaByKey[event.key];
    if (delta === undefined) return;
    position.value = clampPos(position.value + delta * props.step);
  }
  event.preventDefault();
}

// 垂直拖曳調整:往上加、往下減
const isDragging = ref(false);
const dragStartY = ref(0);
const dragStartPos = ref(0);

function onPointerDown(event: PointerEvent) {
  isDragging.value = true;
  dragStartY.value = event.clientY;
  dragStartPos.value = position.value;
  (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
}

function onPointerMove(event: PointerEvent) {
  if (!isDragging.value) return;
  // 每拖曳 2px 調整一個 step
  const deltaSteps = Math.round((dragStartY.value - event.clientY) / 2);
  position.value = clampPos(dragStartPos.value + deltaSteps * props.step);
}

function onPointerUp() {
  isDragging.value = false;
}

function onResonanceInput(event: Event) {
  resonanceState.value = Number((event.target as HTMLInputElement).value);
}
</script>

<template>
  <div
    class="inline-flex flex-col items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-3 shadow-sm"
  >
    <!-- 截止頻率旋鈕:以 role="slider" 提供無障礙語意,可鍵盤與拖曳調整 -->
    <div
      role="slider"
      aria-label="截止頻率"
      tabindex="0"
      :aria-valuemin="minFreq"
      :aria-valuemax="maxFreq"
      :aria-valuenow="Math.round(frequency)"
      :aria-valuetext="freqLabel"
      class="relative size-16 cursor-ns-resize touch-none rounded-full border-4 border-gray-200 bg-gray-50 shadow-inner transition-colors outline-none select-none focus-visible:border-cyan-400"
      @keydown="onKnobKeydown"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
    >
      <!-- 指針:依目前位置旋轉 -->
      <span
        class="absolute top-1 left-1/2 h-1/2 w-0.5 origin-bottom -translate-x-1/2 rounded-full bg-cyan-500"
        :style="{ transform: `translateX(-50%) rotate(${angle}deg)` }"
        aria-hidden="true"
      ></span>
    </div>

    <!-- 目前頻率數值;旋鈕已朗讀,這裡對讀屏器隱藏避免重複 -->
    <output aria-hidden="true" class="text-sm font-bold text-gray-800 tabular-nums">{{
      freqLabel
    }}</output>
    <span
      class="text-[10px] font-semibold tracking-widest text-gray-400 uppercase select-none"
      >Cutoff</span
    >

    <!-- 共振副控 -->
    <div class="mt-1 flex w-full items-center gap-2">
      <span
        class="text-[10px] font-semibold tracking-widest text-gray-400 uppercase select-none"
        >Res</span
      >
      <input
        type="range"
        aria-label="共振"
        min="0"
        max="100"
        :value="resonanceState"
        class="w-full cursor-pointer accent-cyan-500"
        @input="onResonanceInput"
      />
      <output
        aria-hidden="true"
        class="w-7 text-right text-xs font-bold text-gray-800 tabular-nums"
        >{{ resonanceState }}</output
      >
    </div>
  </div>
</template>
