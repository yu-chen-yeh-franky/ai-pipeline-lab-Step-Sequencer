<script setup lang="ts">
import { ref } from 'vue';

const props = withDefaults(
  defineProps<{
    // 初始力度數值(MIDI velocity,一般為 0-127)
    velocity: number;
    // 力度下限
    min?: number;
    // 力度上限
    max?: number;
    // 滑桿標籤,同時作為無障礙名稱
    label?: string;
  }>(),
  {
    min: 0,
    max: 127,
    label: '力度',
  },
);

function clamp(value: number) {
  return Math.min(props.max, Math.max(props.min, Math.round(value)));
}

const velocityState = ref(clamp(props.velocity));

function onInput(event: Event) {
  velocityState.value = Number((event.target as HTMLInputElement).value);
}

// 明確處理鍵盤調整,確保垂直排版下方向鍵語意一致:上/右增加、下/左減少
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
    velocityState.value = props.min;
  } else if (event.key === 'End') {
    velocityState.value = props.max;
  } else {
    const delta = deltaByKey[event.key];
    if (delta === undefined) return;
    velocityState.value = clamp(velocityState.value + delta);
  }
  event.preventDefault();
}
</script>

<template>
  <div
    class="inline-flex flex-col items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 shadow-sm"
  >
    <!-- 即時顯示目前數值;滑桿本身已會朗讀數值,這裡對讀屏器隱藏避免重複 -->
    <output
      aria-hidden="true"
      class="w-10 text-center text-sm font-bold text-gray-800 tabular-nums"
      >{{ velocityState }}</output
    >
    <input
      type="range"
      :aria-label="label"
      aria-orientation="vertical"
      :min="min"
      :max="max"
      :value="velocityState"
      class="h-32 w-4 cursor-pointer accent-emerald-500 [direction:rtl] [writing-mode:vertical-lr]"
      @input="onInput"
      @keydown="onKeydown"
    />
    <span
      class="text-[10px] font-semibold tracking-widest text-gray-400 uppercase select-none"
      >{{ label }}</span
    >
  </div>
</template>
