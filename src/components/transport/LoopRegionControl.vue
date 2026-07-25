<script setup lang="ts">
import { computed, ref } from 'vue';

const props = withDefaults(
  defineProps<{
    // 循環起點(小節,含)
    start?: number;
    // 循環終點(小節,含)
    end?: number;
    // 初始是否開啟循環播放
    enabled?: boolean;
    // 可設定的最小小節
    min?: number;
    // 可設定的最大小節
    max?: number;
  }>(),
  {
    start: 1,
    end: 4,
    enabled: false,
    min: 1,
    max: 64,
  },
);

// 起點夾限在 [min, max-1];終點夾限在 [min+1, max]
// 起點與終點之間至少相差一小節,交由 +/- 按鈕的停用條件維持
function clampStart(value: number) {
  return Math.min(props.max - 1, Math.max(props.min, Math.round(value)));
}

function clampEnd(value: number) {
  return Math.max(props.min + 1, Math.min(props.max, Math.round(value)));
}

const isEnabled = ref(props.enabled);
const startState = ref(clampStart(props.start));
const endState = ref(clampEnd(props.end));

// 循環長度(小節數)
const length = computed(() => endState.value - startState.value + 1);

function incrementStart() {
  if (startState.value < endState.value - 1) startState.value += 1;
}

function decrementStart() {
  if (startState.value > props.min) startState.value -= 1;
}

function incrementEnd() {
  if (endState.value < props.max) endState.value += 1;
}

function decrementEnd() {
  if (endState.value > startState.value + 1) endState.value -= 1;
}

function toggleLoop() {
  isEnabled.value = !isEnabled.value;
}
</script>

<template>
  <div
    role="group"
    aria-label="循環區段控制"
    class="inline-flex items-center gap-4 rounded-lg border border-gray-300 bg-white px-4 py-3 shadow-sm"
  >
    <!-- 循環開關 -->
    <button
      type="button"
      aria-label="循環播放開關"
      :aria-pressed="isEnabled"
      class="flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-semibold transition-colors select-none"
      :class="
        isEnabled
          ? 'border-emerald-500 bg-emerald-400 text-white hover:bg-emerald-500'
          : 'border-gray-300 bg-gray-100 text-gray-600 hover:bg-gray-200'
      "
      @click="toggleLoop"
    >
      <span aria-hidden="true">🔁</span>
      <span>{{ isEnabled ? '循環中' : '循環關' }}</span>
    </button>

    <!-- 起點小節 -->
    <div class="flex flex-col items-center gap-1">
      <span
        class="text-[10px] font-semibold tracking-widest text-gray-400 uppercase select-none"
        >起點</span
      >
      <div class="flex items-center gap-1">
        <button
          type="button"
          aria-label="起點減少"
          :disabled="startState <= min"
          class="flex size-6 items-center justify-center rounded border border-gray-300 bg-gray-100 text-sm text-gray-600 transition-colors select-none hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
          @click="decrementStart"
        >
          <span aria-hidden="true">−</span>
        </button>
        <output
          aria-label="起點小節"
          class="w-8 text-center text-lg font-bold text-gray-800 tabular-nums"
          >{{ startState }}</output
        >
        <button
          type="button"
          aria-label="起點增加"
          :disabled="startState >= endState - 1"
          class="flex size-6 items-center justify-center rounded border border-gray-300 bg-gray-100 text-sm text-gray-600 transition-colors select-none hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
          @click="incrementStart"
        >
          <span aria-hidden="true">+</span>
        </button>
      </div>
    </div>

    <span class="text-lg font-light text-gray-400 select-none" aria-hidden="true"
      >–</span
    >

    <!-- 終點小節 -->
    <div class="flex flex-col items-center gap-1">
      <span
        class="text-[10px] font-semibold tracking-widest text-gray-400 uppercase select-none"
        >終點</span
      >
      <div class="flex items-center gap-1">
        <button
          type="button"
          aria-label="終點減少"
          :disabled="endState <= startState + 1"
          class="flex size-6 items-center justify-center rounded border border-gray-300 bg-gray-100 text-sm text-gray-600 transition-colors select-none hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
          @click="decrementEnd"
        >
          <span aria-hidden="true">−</span>
        </button>
        <output
          aria-label="終點小節"
          class="w-8 text-center text-lg font-bold text-gray-800 tabular-nums"
          >{{ endState }}</output
        >
        <button
          type="button"
          aria-label="終點增加"
          :disabled="endState >= max"
          class="flex size-6 items-center justify-center rounded border border-gray-300 bg-gray-100 text-sm text-gray-600 transition-colors select-none hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
          @click="incrementEnd"
        >
          <span aria-hidden="true">+</span>
        </button>
      </div>
    </div>

    <!-- 循環長度說明 -->
    <output aria-live="polite" class="text-sm font-semibold text-gray-500 select-none"
      >{{ length }} 小節</output
    >
  </div>
</template>
