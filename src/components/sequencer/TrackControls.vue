<script setup lang="ts">
import { ref } from 'vue';

const props = withDefaults(
  defineProps<{
    // 音軌名稱
    name: string;
    // 初始是否靜音
    muted?: boolean;
    // 初始是否獨奏
    solo?: boolean;
    // 初始音量(0–100)
    volume?: number;
  }>(),
  {
    muted: false,
    solo: false,
    volume: 80,
  },
);

function clampVolume(value: number) {
  return Math.min(100, Math.max(0, Math.round(value)));
}

const isMuted = ref(props.muted);
const isSolo = ref(props.solo);
const volumeState = ref(clampVolume(props.volume));

// 切換靜音
function toggleMute() {
  isMuted.value = !isMuted.value;
}

// 切換獨奏
function toggleSolo() {
  isSolo.value = !isSolo.value;
}

// 拖曳滑桿調整音量
function onVolumeInput(event: Event) {
  const input = event.target as HTMLInputElement;
  volumeState.value = clampVolume(Number(input.value));
}
</script>

<template>
  <div
    role="group"
    :aria-label="`音軌 ${name} 控制`"
    class="inline-flex items-center gap-3 rounded-lg border border-gray-300 bg-white px-3 py-2 shadow-sm"
  >
    <!-- 音軌名稱 -->
    <span class="w-20 truncate text-sm font-semibold text-gray-700 select-none">{{
      name
    }}</span>

    <!-- 靜音切換:以 aria-pressed 標示狀態 -->
    <button
      type="button"
      aria-label="靜音"
      :aria-pressed="isMuted"
      class="flex size-8 items-center justify-center rounded-md border text-xs font-bold transition-colors select-none"
      :class="
        isMuted
          ? 'border-amber-500 bg-amber-400 text-white hover:bg-amber-500'
          : 'border-gray-300 bg-gray-100 text-gray-500 hover:bg-gray-200'
      "
      @click="toggleMute"
    >
      M
    </button>

    <!-- 獨奏切換:以 aria-pressed 標示狀態 -->
    <button
      type="button"
      aria-label="獨奏"
      :aria-pressed="isSolo"
      class="flex size-8 items-center justify-center rounded-md border text-xs font-bold transition-colors select-none"
      :class="
        isSolo
          ? 'border-sky-500 bg-sky-400 text-white hover:bg-sky-500'
          : 'border-gray-300 bg-gray-100 text-gray-500 hover:bg-gray-200'
      "
      @click="toggleSolo"
    >
      S
    </button>

    <!-- 音量滑桿:靜音時降低透明度提示 -->
    <div class="flex items-center gap-2" :class="isMuted ? 'opacity-50' : ''">
      <input
        type="range"
        :aria-label="`音軌 ${name} 音量`"
        min="0"
        max="100"
        step="1"
        :value="volumeState"
        class="h-1.5 w-28 cursor-pointer appearance-none rounded-full bg-gray-200 accent-emerald-500"
        @input="onVolumeInput"
      />
      <span class="w-8 text-right text-xs font-semibold text-gray-600 tabular-nums select-none">{{
        volumeState
      }}</span>
    </div>
  </div>
</template>
