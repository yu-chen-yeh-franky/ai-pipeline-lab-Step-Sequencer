<script setup lang="ts">
import { computed, ref } from 'vue';

const props = withDefaults(
  defineProps<{
    // 初始 X 值(0–100)
    x?: number;
    // 初始 Y 值(0–100)
    y?: number;
    // 每次鍵盤調整的間隔
    step?: number;
    // X 軸標籤
    labelX?: string;
    // Y 軸標籤
    labelY?: string;
  }>(),
  {
    x: 50,
    y: 50,
    step: 5,
    labelX: 'X',
    labelY: 'Y',
  },
);

function clamp(value: number) {
  return Math.min(100, Math.max(0, Math.round(value)));
}

const xState = ref(clamp(props.x));
const yState = ref(clamp(props.y));

// 控制點在觸控板上的位置(Y 反向,使數值越大越靠上)
const handleStyle = computed(() => ({
  left: `${xState.value}%`,
  top: `${100 - yState.value}%`,
}));

const coordText = computed(
  () => `${props.labelX} ${xState.value},${props.labelY} ${yState.value}`,
);

// 鍵盤調整:左右改變 X、上下改變 Y,PageUp/PageDown 大幅調整,Home 回到中央
function onKeydown(event: KeyboardEvent) {
  switch (event.key) {
    case 'ArrowRight':
      xState.value = clamp(xState.value + props.step);
      break;
    case 'ArrowLeft':
      xState.value = clamp(xState.value - props.step);
      break;
    case 'ArrowUp':
      yState.value = clamp(yState.value + props.step);
      break;
    case 'ArrowDown':
      yState.value = clamp(yState.value - props.step);
      break;
    case 'PageUp':
      yState.value = clamp(yState.value + props.step * 2);
      break;
    case 'PageDown':
      yState.value = clamp(yState.value - props.step * 2);
      break;
    case 'Home':
      xState.value = 50;
      yState.value = 50;
      break;
    default:
      return;
  }
  event.preventDefault();
}

// 依指標位置設定 X/Y
function setFromPointer(event: PointerEvent, el: HTMLElement) {
  const rect = el.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;
  xState.value = clamp(((event.clientX - rect.left) / rect.width) * 100);
  yState.value = clamp((1 - (event.clientY - rect.top) / rect.height) * 100);
}

const isDragging = ref(false);

function onPointerDown(event: PointerEvent) {
  isDragging.value = true;
  const el = event.currentTarget as HTMLElement;
  el.setPointerCapture(event.pointerId);
  setFromPointer(event, el);
}

function onPointerMove(event: PointerEvent) {
  if (!isDragging.value) return;
  setFromPointer(event, event.currentTarget as HTMLElement);
}

function onPointerUp() {
  isDragging.value = false;
}
</script>

<template>
  <div
    class="inline-flex flex-col items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-3 shadow-sm"
  >
    <!-- 觸控板:可鍵盤與拖曳調整,X/Y 值以 aria-label 與座標文字同步呈現 -->
    <div
      role="group"
      tabindex="0"
      :aria-label="`XY 觸控板,${coordText}`"
      class="relative size-40 cursor-crosshair touch-none rounded-md bg-gray-900 outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400"
      @keydown="onKeydown"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
    >
      <!-- 十字參考線 -->
      <div
        class="absolute inset-x-0 top-1/2 h-px bg-gray-700"
        aria-hidden="true"
      ></div>
      <div
        class="absolute inset-y-0 left-1/2 w-px bg-gray-700"
        aria-hidden="true"
      ></div>
      <!-- 控制點 -->
      <div
        class="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-fuchsia-400 shadow"
        :style="handleStyle"
        aria-hidden="true"
      ></div>
    </div>

    <!-- 目前座標 -->
    <output class="text-xs font-bold text-gray-700 tabular-nums select-none">{{
      coordText
    }}</output>
  </div>
</template>
