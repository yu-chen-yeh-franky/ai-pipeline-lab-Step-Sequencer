<script setup lang="ts">
// 變體 3:專業 DAW 密集型 —— 版面骨架改成「固定工具列 + 佔滿其餘空間的編輯區」。
// 資訊密度優先:小尺寸格子、斑馬紋音軌列、每軌各自的顏色,
// 工具列上有隨播放頭走動的小節位置讀數。
import { computed } from 'vue';

import StepTrack from '@/components/sequencer/StepTrack.vue';
import { useAudioEngine } from '@/composables/useAudioEngine';
import { MAX_BPM, MIN_BPM, STEP_COUNT, useSequencerStore } from '@/stores/sequencer';
import type { SequencerTrackId } from '@/types/sequencer';

const store = useSequencerStore();
const audioEngine = useAudioEngine();

// 純 UI 用:每軌一個代表色,只作用在「已開啟」的格子上
const TRACK_ACCENT: Record<SequencerTrackId, string> = {
  kick: '[&_button[aria-pressed=true]]:bg-blue-600 [&_button[aria-pressed=true]]:hover:bg-blue-500',
  snare:
    '[&_button[aria-pressed=true]]:bg-violet-600 [&_button[aria-pressed=true]]:hover:bg-violet-500',
  hihat:
    '[&_button[aria-pressed=true]]:bg-teal-600 [&_button[aria-pressed=true]]:hover:bg-teal-500',
};

// 純 UI 用:16 步 = 1 小節 4 拍,把播放頭換算成「小節.拍.十六分音符」
const positionLabel = computed(() => {
  if (store.currentStep < 0) return '1.1.1';
  return `1.${Math.floor(store.currentStep / 4) + 1}.${(store.currentStep % 4) + 1}`;
});

const stepNumbers = Array.from({ length: STEP_COUNT }, (_, index) => index + 1);

// AudioContext 只能在使用者手勢中建立/resume,所以直接綁在按鈕上
function onPlay() {
  void audioEngine.start();
}

function onStop() {
  audioEngine.stop();
}

function onBpmChange(event: Event) {
  const input = event.target as HTMLInputElement;
  store.setBpm(Number(input.value));
  // 輸入被夾限或無效時,把顯示值同步回目前 BPM
  input.value = String(store.bpm);
}
</script>

<template>
  <div class="min-h-full bg-slate-100 text-slate-700">
    <!-- 工具列:黏在捲動區頂端,所有走帶控制擠在一條 44px 高的橫條裡 -->
    <div
      class="sticky top-0 z-10 flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-slate-300 bg-white px-3 py-2 shadow-sm"
    >
      <h1 class="mr-1 text-xs font-semibold tracking-wide text-slate-900">Sequencer</h1>

      <div class="flex items-center gap-1">
        <button
          type="button"
          :disabled="store.isPlaying"
          aria-label="播放"
          class="flex size-8 items-center justify-center rounded border border-slate-300 bg-slate-50 text-sm text-emerald-600 transition-colors select-none hover:bg-slate-200 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:text-slate-400 disabled:opacity-50 motion-reduce:transition-none"
          @click="onPlay"
        >
          ▶
        </button>
        <button
          type="button"
          :disabled="!store.isPlaying"
          aria-label="停止"
          class="flex size-8 items-center justify-center rounded border border-slate-300 bg-slate-50 text-sm text-slate-700 transition-colors select-none hover:bg-slate-200 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:text-slate-400 disabled:opacity-50 motion-reduce:transition-none"
          @click="onStop"
        >
          ■
        </button>
      </div>

      <span class="h-6 w-px bg-slate-300" aria-hidden="true"></span>

      <label class="flex items-center gap-1.5">
        <span class="text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase"
          >Tempo</span
        >
        <input
          type="number"
          :value="store.bpm"
          :min="MIN_BPM"
          :max="MAX_BPM"
          step="1"
          class="h-8 w-16 rounded border border-slate-300 bg-white px-1.5 text-right text-sm font-semibold text-slate-900 tabular-nums outline-none focus-visible:border-blue-600 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-blue-600"
          @change="onBpmChange"
        />
      </label>

      <span class="h-6 w-px bg-slate-300" aria-hidden="true"></span>

      <!-- 位置讀數:小節.拍.十六分音符,由播放頭換算 -->
      <div class="flex items-center gap-1.5">
        <span class="text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase"
          >Position</span
        >
        <output
          class="flex h-8 min-w-[4.5rem] items-center justify-end rounded border border-slate-300 bg-slate-900 px-2 font-mono text-sm text-emerald-400 tabular-nums"
          >{{ positionLabel }}</output
        >
      </div>

      <span
        class="ml-auto rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] uppercase"
        :class="store.isPlaying ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'"
        >{{ store.isPlaying ? 'Playing' : 'Stopped' }}</span
      >
    </div>

    <!-- 編輯區:窄格子 + 斑馬紋列,一眼看完整個 pattern -->
    <div class="overflow-x-auto p-3">
      <div
        class="flex w-max flex-col gap-px rounded border border-slate-300 bg-slate-300 p-px [&_button]:size-7 [&_button]:rounded-[3px] [&_button]:border-0 [&_button]:transition-colors [&_button]:focus-visible:outline-2 [&_button]:focus-visible:outline-offset-1 [&_button]:focus-visible:outline-blue-600 [&_button]:motion-reduce:transition-none [&_button[aria-pressed=false]]:bg-slate-200 [&_button[aria-pressed=false]]:hover:bg-slate-300 [&_li:nth-child(4n+1):not(:first-child)]:ml-1.5 [&_li[aria-current]]:bg-amber-300/70 [&_li[aria-current]]:ring-0 [&_span]:w-24 [&_span]:text-xs [&_span]:font-semibold [&_span]:text-slate-600"
      >
        <!-- 步數尺:左側 6rem 名稱欄 + 0.75rem 間距 + 列本身的 0.5rem 內距 -->
        <div
          class="flex gap-1 bg-slate-50 py-1 pl-[7.25rem] [&>span:nth-child(4n+1):not(:first-child)]:ml-1.5"
          aria-hidden="true"
        >
          <span
            v-for="number in stepNumbers"
            :key="number"
            class="w-8 text-center text-[10px] tabular-nums"
            :class="(number - 1) % 4 === 0 ? 'font-bold text-slate-700' : 'text-slate-400'"
            >{{ number }}</span
          >
        </div>

        <div
          v-for="(track, index) in store.tracks"
          :key="track.id"
          class="px-2 py-1"
          :class="[index % 2 === 0 ? 'bg-white' : 'bg-slate-50', TRACK_ACCENT[track.id]]"
        >
          <StepTrack
            :steps="track.steps"
            :current-step="store.currentStep"
            :track-name="track.name"
            @toggle-step="(stepIndex) => store.toggleStep(track.id, stepIndex)"
          />
        </div>
      </div>
    </div>
  </div>
</template>
