<script setup lang="ts">
import { ref } from 'vue';

const props = withDefaults(
  defineProps<{
    // 初始是否開啟節拍器
    enabled?: boolean;
    // 初始節拍器音量(0-100)
    volume?: number;
  }>(),
  {
    enabled: false,
    volume: 80,
  },
);

function clampVolume(value: number) {
  return Math.min(100, Math.max(0, Math.round(value)));
}

const isEnabled = ref(props.enabled);
const volumeState = ref(clampVolume(props.volume));

// 切換節拍器開/關
function toggle() {
  isEnabled.value = !isEnabled.value;
}

function onVolumeInput(event: Event) {
  volumeState.value = Number((event.target as HTMLInputElement).value);
}
</script>

<template>
  <div
    role="group"
    aria-label="節拍器"
    class="inline-flex items-center gap-3 rounded-lg border border-gray-300 bg-white px-4 py-3 shadow-sm"
  >
    <!-- 開/關切換按鈕:以 aria-pressed 標示狀態 -->
    <button
      type="button"
      aria-label="節拍器開關"
      :aria-pressed="isEnabled"
      class="flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-semibold transition-colors select-none"
      :class="
        isEnabled
          ? 'border-emerald-500 bg-emerald-400 text-white hover:bg-emerald-500'
          : 'border-gray-300 bg-gray-100 text-gray-600 hover:bg-gray-200'
      "
      @click="toggle"
    >
      <!-- 狀態指示點 -->
      <span
        class="size-2 rounded-full"
        :class="isEnabled ? 'bg-white' : 'bg-gray-400'"
        aria-hidden="true"
      ></span>
      <span aria-hidden="true">🎵</span>
      <span>{{ isEnabled ? '開啟' : '關閉' }}</span>
    </button>

    <!-- 音量設定:關閉時降低透明度提示但仍可調整 -->
    <div
      class="flex items-center gap-2 transition-opacity"
      :class="isEnabled ? 'opacity-100' : 'opacity-40'"
    >
      <span
        class="text-[10px] font-semibold tracking-widest text-gray-400 uppercase select-none"
        >音量</span
      >
      <input
        type="range"
        aria-label="節拍器音量"
        min="0"
        max="100"
        :value="volumeState"
        class="w-24 cursor-pointer accent-emerald-500"
        @input="onVolumeInput"
      />
      <!-- 即時顯示音量數值;滑桿本身已朗讀數值,這裡對讀屏器隱藏避免重複 -->
      <output
        aria-hidden="true"
        class="w-8 text-right text-sm font-bold text-gray-800 tabular-nums"
        >{{ volumeState }}</output
      >
    </div>
  </div>
</template>
