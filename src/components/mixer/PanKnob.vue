<script setup lang="ts">
import { computed, ref } from 'vue';

const props = withDefaults(
  defineProps<{
    // 初始聲相值(負為左、0 置中、正為右)
    pan?: number;
    // 聲相範圍上限(左右對稱,例如 50 代表 L50–R50)
    range?: number;
    // 每次調整的間隔
    step?: number;
  }>(),
  {
    pan: 0,
    range: 50,
    step: 1,
  },
);

function clamp(value: number) {
  return Math.min(props.range, Math.max(-props.range, Math.round(value)));
}

const panState = ref(clamp(props.pan));

// 依目前數值換算旋鈕指針角度(-135° 到 135°,中央為 0°)
const angle = computed(() => (panState.value / props.range) * 135);

// 顯示用文字:0 為置中 C,負值標 L、正值標 R
const displayValue = computed(() => {
  if (panState.value === 0) return 'C';
  return panState.value < 0 ? `L${-panState.value}` : `R${panState.value}`;
});

// 鍵盤調整:上/右往右聲相、下/左往左聲相,PageUp/PageDown 大幅調整,Home/End 直達左右
const deltaByKey: Record<string, number> = {
  ArrowUp: 1,
  ArrowRight: 1,
  ArrowDown: -1,
  ArrowLeft: -1,
  PageUp: 10,
  PageDown: -10,
};

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Home') {
    panState.value = -props.range;
  } else if (event.key === 'End') {
    panState.value = props.range;
  } else {
    const delta = deltaByKey[event.key];
    if (delta === undefined) return;
    panState.value = clamp(panState.value + delta * props.step);
  }
  event.preventDefault();
}

// 垂直拖曳調整:往上往右聲相、往下往左聲相
const isDragging = ref(false);
const dragStartY = ref(0);
const dragStartPan = ref(0);

function onPointerDown(event: PointerEvent) {
  isDragging.value = true;
  dragStartY.value = event.clientY;
  dragStartPan.value = panState.value;
  (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
}

function onPointerMove(event: PointerEvent) {
  if (!isDragging.value) return;
  // 每拖曳 2px 調整一個 step
  const deltaSteps = Math.round((dragStartY.value - event.clientY) / 2);
  panState.value = clamp(dragStartPan.value + deltaSteps * props.step);
}

function onPointerUp() {
  isDragging.value = false;
}

// 雙擊歸中
function recenter() {
  panState.value = 0;
}
</script>

<template>
  <div
    class="inline-flex flex-col items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-3 shadow-sm"
  >
    <!-- 旋鈕本體:以 role="slider" 提供無障礙語意,可鍵盤、拖曳與雙擊歸中 -->
    <div
      role="slider"
      aria-label="聲相"
      tabindex="0"
      :aria-valuemin="-range"
      :aria-valuemax="range"
      :aria-valuenow="panState"
      :aria-valuetext="displayValue"
      class="relative size-16 cursor-ns-resize touch-none rounded-full border-4 border-gray-200 bg-gray-50 shadow-inner transition-colors outline-none select-none focus-visible:border-sky-400"
      @keydown="onKeydown"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @dblclick="recenter"
    >
      <!-- 指針:依目前數值旋轉 -->
      <span
        class="absolute top-1 left-1/2 h-1/2 w-0.5 origin-bottom -translate-x-1/2 rounded-full bg-sky-500"
        :style="{ transform: `translateX(-50%) rotate(${angle}deg)` }"
        aria-hidden="true"
      ></span>
    </div>

    <!-- 即時顯示目前數值;旋鈕已朗讀數值,這裡對讀屏器隱藏避免重複 -->
    <output aria-hidden="true" class="text-sm font-bold text-gray-800 tabular-nums">{{
      displayValue
    }}</output>

    <!-- L / R 端點標示 -->
    <div
      class="flex w-16 justify-between text-[10px] font-semibold text-gray-400 select-none"
      aria-hidden="true"
    >
      <span>L</span>
      <span>R</span>
    </div>
  </div>
</template>
