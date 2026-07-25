<script setup lang="ts">
import { computed, ref } from 'vue';

const props = withDefaults(
  defineProps<{
    // 初始搖擺量(百分比,套用在偶數步的時間偏移)
    swing: number;
    // 搖擺量下限
    min?: number;
    // 搖擺量上限
    max?: number;
    // 每次調整的間隔
    step?: number;
  }>(),
  {
    min: 0,
    max: 75,
    step: 1,
  },
);

function clamp(value: number) {
  return Math.min(props.max, Math.max(props.min, Math.round(value)));
}

const swingState = ref(clamp(props.swing));

// 依目前數值換算旋鈕指針角度(-135° 到 135°,共 270° 行程)
const angle = computed(() => {
  const ratio = (swingState.value - props.min) / (props.max - props.min);
  return -135 + ratio * 270;
});

// 鍵盤調整:上/右增加、下/左減少,PageUp/PageDown 大幅調整,Home/End 直達上下限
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
    swingState.value = props.min;
  } else if (event.key === 'End') {
    swingState.value = props.max;
  } else {
    const delta = deltaByKey[event.key];
    if (delta === undefined) return;
    swingState.value = clamp(swingState.value + delta * props.step);
  }
  event.preventDefault();
}

// 垂直拖曳調整:往上加、往下減
const isDragging = ref(false);
const dragStartY = ref(0);
const dragStartSwing = ref(0);

function onPointerDown(event: PointerEvent) {
  isDragging.value = true;
  dragStartY.value = event.clientY;
  dragStartSwing.value = swingState.value;
  (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
}

function onPointerMove(event: PointerEvent) {
  if (!isDragging.value) return;
  // 每拖曳 2px 調整一個 step
  const deltaSteps = Math.round((dragStartY.value - event.clientY) / 2);
  swingState.value = clamp(dragStartSwing.value + deltaSteps * props.step);
}

function onPointerUp() {
  isDragging.value = false;
}
</script>

<template>
  <div
    class="inline-flex flex-col items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-3 shadow-sm"
  >
    <!-- 旋鈕本體:以 role="slider" 提供無障礙語意,可鍵盤與拖曳調整 -->
    <div
      role="slider"
      aria-label="搖擺量"
      tabindex="0"
      :aria-valuemin="min"
      :aria-valuemax="max"
      :aria-valuenow="swingState"
      :aria-valuetext="`${swingState}%`"
      class="relative size-16 cursor-ns-resize touch-none rounded-full border-4 border-gray-200 bg-gray-50 shadow-inner transition-colors outline-none select-none focus-visible:border-purple-400"
      @keydown="onKeydown"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
    >
      <!-- 指針:依目前數值旋轉 -->
      <span
        class="absolute top-1 left-1/2 h-1/2 w-0.5 origin-bottom -translate-x-1/2 rounded-full bg-purple-500"
        :style="{ transform: `translateX(-50%) rotate(${angle}deg)` }"
        aria-hidden="true"
      ></span>
    </div>

    <!-- 即時顯示目前數值;旋鈕已朗讀數值,這裡對讀屏器隱藏避免重複 -->
    <output
      aria-hidden="true"
      class="text-sm font-bold text-gray-800 tabular-nums"
      >{{ swingState }}%</output
    >
    <span
      class="text-[10px] font-semibold tracking-widest text-gray-400 uppercase select-none"
      >Swing</span
    >
  </div>
</template>
