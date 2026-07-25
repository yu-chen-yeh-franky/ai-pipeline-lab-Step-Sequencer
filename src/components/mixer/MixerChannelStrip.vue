<script setup lang="ts">
import { ref } from 'vue';

import LevelMeter from './LevelMeter.vue';
import PanKnob from './PanKnob.vue';

const props = withDefaults(
  defineProps<{
    // 通道名稱
    name: string;
    // 初始音量(0–100)
    volume?: number;
    // 初始聲相(-50 到 50)
    pan?: number;
    // 初始是否靜音
    muted?: boolean;
    // 初始是否獨奏
    solo?: boolean;
    // 電平表的 RMS 值(dB)
    rms?: number;
    // 電平表的峰值(dB)
    peak?: number;
  }>(),
  {
    volume: 80,
    pan: 0,
    muted: false,
    solo: false,
    rms: -60,
    peak: -60,
  },
);

function clampVolume(value: number) {
  return Math.min(100, Math.max(0, Math.round(value)));
}

const volumeState = ref(clampVolume(props.volume));
const isMuted = ref(props.muted);
const isSolo = ref(props.solo);

function onVolumeInput(event: Event) {
  volumeState.value = Number((event.target as HTMLInputElement).value);
}

function toggleMute() {
  isMuted.value = !isMuted.value;
}

function toggleSolo() {
  isSolo.value = !isSolo.value;
}
</script>

<template>
  <div
    role="group"
    :aria-label="`${name} 混音通道`"
    class="inline-flex w-28 flex-col items-center gap-3 rounded-lg border border-gray-300 bg-white px-3 py-3 shadow-sm"
  >
    <!-- 通道名稱 -->
    <span class="w-full truncate text-center text-sm font-bold text-gray-700">{{
      name
    }}</span>

    <!-- 聲相旋鈕 -->
    <PanKnob :pan="pan" />

    <!-- 音量推桿與電平表並排 -->
    <div class="flex items-end gap-2">
      <div
        class="flex flex-col items-center gap-1 transition-opacity"
        :class="isMuted ? 'opacity-40' : 'opacity-100'"
      >
        <input
          type="range"
          :aria-label="`${name} 音量`"
          aria-orientation="vertical"
          min="0"
          max="100"
          :value="volumeState"
          class="h-32 w-4 cursor-pointer accent-emerald-500 [direction:rtl] [writing-mode:vertical-lr]"
          @input="onVolumeInput"
        />
        <output
          aria-hidden="true"
          class="text-xs font-bold text-gray-800 tabular-nums"
          >{{ volumeState }}</output
        >
      </div>
      <LevelMeter :rms="rms" :peak="peak" />
    </div>

    <!-- 靜音 / 獨奏 -->
    <div class="flex gap-2">
      <button
        type="button"
        :aria-label="`${name} 靜音`"
        :aria-pressed="isMuted"
        class="flex size-8 items-center justify-center rounded-md border text-xs font-bold transition-colors select-none"
        :class="
          isMuted
            ? 'border-amber-500 bg-amber-400 text-white hover:bg-amber-500'
            : 'border-gray-300 bg-gray-100 text-gray-600 hover:bg-gray-200'
        "
        @click="toggleMute"
      >
        M
      </button>
      <button
        type="button"
        :aria-label="`${name} 獨奏`"
        :aria-pressed="isSolo"
        class="flex size-8 items-center justify-center rounded-md border text-xs font-bold transition-colors select-none"
        :class="
          isSolo
            ? 'border-sky-500 bg-sky-400 text-white hover:bg-sky-500'
            : 'border-gray-300 bg-gray-100 text-gray-600 hover:bg-gray-200'
        "
        @click="toggleSolo"
      >
        S
      </button>
    </div>
  </div>
</template>
