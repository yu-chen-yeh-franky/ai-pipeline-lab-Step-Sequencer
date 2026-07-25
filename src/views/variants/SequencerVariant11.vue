<script setup lang="ts">
// 變體 11:包浩斯構成 —— 只用紅黃藍三原色加黑,形狀本身就是控制項:
// 圓形是播放、方形是停止,標題以直排壓在左緣,粗黑線分割版面。
import StepTrack from '@/components/sequencer/StepTrack.vue';
import { useAudioEngine } from '@/composables/useAudioEngine';
import { MAX_BPM, MIN_BPM, useSequencerStore } from '@/stores/sequencer';
import type { SequencerTrackId } from '@/types/sequencer';

const store = useSequencerStore();
const audioEngine = useAudioEngine();

// 純 UI 用:三軌各配一個原色,只作用在已開啟的格子上
const TRACK_COLOR: Record<SequencerTrackId, string> = {
  kick: '[&_button[aria-pressed=true]]:bg-[#d62828] [&_button[aria-pressed=true]]:hover:bg-[#e8503f]',
  snare:
    '[&_button[aria-pressed=true]]:bg-[#f6bd16] [&_button[aria-pressed=true]]:hover:bg-[#ffd24d]',
  hihat:
    '[&_button[aria-pressed=true]]:bg-[#1d4ed8] [&_button[aria-pressed=true]]:hover:bg-[#3b6ae8]',
};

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
  <div class="min-h-full bg-[#f2efe9] p-4 text-black sm:p-8">
    <div class="mx-auto flex max-w-5xl gap-6">
      <!-- 直排標題:貼著左緣的一條垂直文字,和粗黑線一起當版面骨幹 -->
      <h1
        class="hidden text-sm font-bold tracking-[0.5em] uppercase [writing-mode:vertical-rl] sm:block"
      >
        Rhythm Composition No.1
      </h1>

      <div class="flex min-w-0 flex-1 flex-col gap-6 border-l-4 border-black pl-6 sm:pl-8">
        <h1 class="text-2xl font-bold tracking-[0.2em] uppercase sm:hidden">Rhythm No.1</h1>

        <!-- 控制區:形狀即功能。圓=播放、方=停止,BPM 是一條黃色帶上的數字 -->
        <div class="flex flex-wrap items-center gap-6 border-b-4 border-black pb-6">
          <button
            type="button"
            :disabled="store.isPlaying"
            aria-label="播放"
            class="flex size-20 items-center justify-center rounded-full bg-[#d62828] text-2xl text-white transition-colors select-none hover:bg-[#e8503f] focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-black disabled:cursor-not-allowed disabled:bg-black/15 disabled:text-black/35 motion-reduce:transition-none"
            @click="onPlay"
          >
            ▶
          </button>
          <button
            type="button"
            :disabled="!store.isPlaying"
            aria-label="停止"
            class="flex size-20 items-center justify-center bg-[#1d4ed8] text-2xl text-white transition-colors select-none hover:bg-[#3b6ae8] focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-black disabled:cursor-not-allowed disabled:bg-black/15 disabled:text-black/35 motion-reduce:transition-none"
            @click="onStop"
          >
            ■
          </button>

          <label class="ml-auto flex items-center gap-4 bg-[#f6bd16] px-5 py-3">
            <span class="text-[11px] font-bold tracking-[0.3em] uppercase">Tempo</span>
            <input
              type="number"
              :value="store.bpm"
              :min="MIN_BPM"
              :max="MAX_BPM"
              step="1"
              class="w-[3.5ch] [appearance:textfield] bg-transparent text-right text-4xl font-bold tabular-nums outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              @change="onBpmChange"
            />
          </label>
        </div>

        <!-- 編輯區:三軌各自一個原色,格子是無圓角的色塊,格線只有黑白兩色 -->
        <div class="overflow-x-auto">
          <div class="flex w-max flex-col gap-4">
            <div
              v-for="track in store.tracks"
              :key="track.id"
              :class="[
                TRACK_COLOR[track.id],
                '[&_button]:size-11 [&_button]:rounded-none [&_button]:border-2 [&_button]:border-black [&_button]:transition-colors [&_button]:focus-visible:outline-3 [&_button]:focus-visible:outline-offset-2 [&_button]:focus-visible:outline-black [&_button]:motion-reduce:transition-none [&_button[aria-pressed=false]]:bg-transparent [&_button[aria-pressed=false]]:hover:bg-black/10 [&_li:nth-child(4n+1):not(:first-child)]:ml-4 [&_li[aria-current]]:bg-black [&_li[aria-current]]:ring-0 [&_span]:w-20 [&_span]:text-xs [&_span]:font-bold [&_span]:tracking-[0.2em] [&_span]:text-black [&_span]:uppercase',
              ]"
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

        <p class="text-[11px] font-bold tracking-[0.3em] uppercase">
          {{ store.isPlaying ? 'In motion' : 'At rest' }}
        </p>
      </div>
    </div>
  </div>
</template>
