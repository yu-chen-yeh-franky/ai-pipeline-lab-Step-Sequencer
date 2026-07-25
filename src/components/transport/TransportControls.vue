<script setup lang="ts">
import { computed, ref } from 'vue';

// 播放狀態:停止、播放中、暫停
type PlaybackState = 'stopped' | 'playing' | 'paused';

const props = withDefaults(
  defineProps<{
    // 初始播放狀態
    state?: PlaybackState;
    // 初始是否為錄音啟用狀態
    recording?: boolean;
  }>(),
  {
    state: 'stopped',
    recording: false,
  },
);

const playbackState = ref<PlaybackState>(props.state);
const isRecording = ref(props.recording);

const isPlaying = computed(() => playbackState.value === 'playing');

// 狀態顯示文字:錄音優先標示,其餘依播放狀態對應
const statusLabel = computed(() => {
  if (isRecording.value && playbackState.value === 'playing') return '錄音中';
  switch (playbackState.value) {
    case 'playing':
      return '播放中';
    case 'paused':
      return '已暫停';
    default:
      return '已停止';
  }
});

// 播放/暫停切換:播放中則暫停,否則開始播放
function togglePlay() {
  playbackState.value = isPlaying.value ? 'paused' : 'playing';
}

// 停止:回到停止狀態並結束錄音
function stop() {
  playbackState.value = 'stopped';
  isRecording.value = false;
}

// 切換錄音啟用狀態
function toggleRecord() {
  isRecording.value = !isRecording.value;
}
</script>

<template>
  <div
    role="group"
    aria-label="播放控制列"
    class="inline-flex items-center gap-3 rounded-lg border border-gray-300 bg-white px-3 py-2 shadow-sm"
  >
    <!-- 播放/暫停:以 aria-pressed 標示是否播放中 -->
    <button
      type="button"
      :aria-label="isPlaying ? '暫停' : '播放'"
      :aria-pressed="isPlaying"
      class="flex size-9 items-center justify-center rounded-md border text-base transition-colors select-none"
      :class="
        isPlaying
          ? 'border-emerald-500 bg-emerald-400 text-white hover:bg-emerald-500'
          : 'border-gray-300 bg-gray-100 text-gray-600 hover:bg-gray-200'
      "
      @click="togglePlay"
    >
      <span aria-hidden="true">{{ isPlaying ? '❚❚' : '▶' }}</span>
    </button>

    <!-- 停止:回到停止狀態 -->
    <button
      type="button"
      aria-label="停止"
      :disabled="playbackState === 'stopped' && !isRecording"
      class="flex size-9 items-center justify-center rounded-md border border-gray-300 bg-gray-100 text-base text-gray-600 transition-colors select-none hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
      @click="stop"
    >
      <span aria-hidden="true">■</span>
    </button>

    <!-- 錄音:以 aria-pressed 標示是否啟用錄音 -->
    <button
      type="button"
      aria-label="錄音"
      :aria-pressed="isRecording"
      class="flex size-9 items-center justify-center rounded-md border text-base transition-colors select-none"
      :class="
        isRecording
          ? 'border-red-500 bg-red-500 text-white hover:bg-red-600'
          : 'border-gray-300 bg-gray-100 text-red-500 hover:bg-gray-200'
      "
      @click="toggleRecord"
    >
      <span aria-hidden="true">●</span>
    </button>

    <!-- 目前狀態顯示 -->
    <div class="flex items-center gap-2 pl-1" aria-live="polite">
      <span
        class="size-2 rounded-full"
        :class="
          isRecording && isPlaying
            ? 'bg-red-500'
            : isPlaying
              ? 'bg-emerald-400'
              : playbackState === 'paused'
                ? 'bg-amber-400'
                : 'bg-gray-300'
        "
        aria-hidden="true"
      ></span>
      <span class="text-sm font-semibold text-gray-700 select-none">{{
        statusLabel
      }}</span>
    </div>
  </div>
</template>
