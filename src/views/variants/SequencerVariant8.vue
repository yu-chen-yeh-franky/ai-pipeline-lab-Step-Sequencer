<script setup lang="ts">
// 變體 8:玻璃擬態 —— 彩色極光背景上浮著一塊毛玻璃面板,
// 所有控制都是半透明的白,靠模糊與邊緣高光而不是實色來分層。
import StepTrack from '@/components/sequencer/StepTrack.vue';
import { useAudioEngine } from '@/composables/useAudioEngine';
import { MAX_BPM, MIN_BPM, useSequencerStore } from '@/stores/sequencer';

const store = useSequencerStore();
const audioEngine = useAudioEngine();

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
  <div class="relative min-h-full overflow-hidden bg-[#1b1035] p-4 sm:p-10">
    <!-- 極光:兩團大面積模糊色光,純裝飾 -->
    <div
      class="pointer-events-none absolute -top-40 -left-32 size-[32rem] rounded-full bg-violet-500/45 blur-[120px]"
      aria-hidden="true"
    ></div>
    <div
      class="pointer-events-none absolute -right-24 bottom-[-12rem] size-[34rem] rounded-full bg-teal-400/35 blur-[130px]"
      aria-hidden="true"
    ></div>

    <!-- 毛玻璃面板 -->
    <div
      class="relative mx-auto flex max-w-4xl flex-col gap-7 rounded-3xl border border-white/25 bg-white/10 p-6 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.7)] backdrop-blur-2xl sm:p-9"
    >
      <header class="flex flex-wrap items-center justify-between gap-3">
        <h1 class="text-2xl font-medium tracking-wide text-white/95">Step Sequencer</h1>
        <span class="text-xs font-medium tracking-[0.2em] text-white/55 uppercase">{{
          store.isPlaying ? 'Playing' : 'Paused'
        }}</span>
      </header>

      <div class="flex flex-wrap items-center gap-4">
        <button
          type="button"
          :disabled="store.isPlaying"
          class="rounded-2xl border border-white/40 bg-white/25 px-7 py-3 text-sm font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] backdrop-blur transition-colors select-none hover:bg-white/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/80 disabled:cursor-not-allowed disabled:border-white/10 disabled:bg-white/5 disabled:text-white/35 disabled:shadow-none motion-reduce:transition-none"
          @click="onPlay"
        >
          ▶ 播放
        </button>
        <button
          type="button"
          :disabled="!store.isPlaying"
          class="rounded-2xl border border-white/25 bg-white/10 px-7 py-3 text-sm font-medium text-white/90 backdrop-blur transition-colors select-none hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/80 disabled:cursor-not-allowed disabled:border-white/10 disabled:bg-white/5 disabled:text-white/35 motion-reduce:transition-none"
          @click="onStop"
        >
          ■ 停止
        </button>

        <label
          class="ml-auto flex items-baseline gap-2 rounded-2xl border border-white/25 bg-white/10 px-4 py-2 backdrop-blur"
        >
          <input
            type="number"
            :value="store.bpm"
            :min="MIN_BPM"
            :max="MAX_BPM"
            step="1"
            class="w-[3.5ch] [appearance:textfield] bg-transparent text-right text-2xl font-medium text-white tabular-nums outline-none placeholder:text-white/40 focus-visible:text-teal-200 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            @change="onBpmChange"
          />
          <span class="text-[11px] tracking-[0.2em] text-white/55 uppercase">bpm</span>
        </label>
      </div>

      <!-- 編輯區:內層再一片更淡的玻璃,格子未啟用時幾乎透明 -->
      <div class="overflow-x-auto rounded-2xl border border-white/15 bg-white/5 p-5">
        <div
          class="flex w-max flex-col gap-2.5 [&_button]:size-11 [&_button]:rounded-xl [&_button]:border [&_button]:backdrop-blur [&_button]:transition-colors [&_button]:focus-visible:outline-2 [&_button]:focus-visible:outline-offset-2 [&_button]:focus-visible:outline-white [&_button]:motion-reduce:transition-none [&_button[aria-pressed=false]]:border-white/20 [&_button[aria-pressed=false]]:bg-white/8 [&_button[aria-pressed=false]]:hover:bg-white/20 [&_button[aria-pressed=true]]:border-white/60 [&_button[aria-pressed=true]]:bg-teal-300/80 [&_button[aria-pressed=true]]:shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] [&_button[aria-pressed=true]]:hover:bg-teal-200/90 [&_li:nth-child(4n+1):not(:first-child)]:ml-3.5 [&_li[aria-current]]:rounded-xl [&_li[aria-current]]:bg-white/25 [&_li[aria-current]]:ring-1 [&_li[aria-current]]:ring-white/70 [&_span]:w-16 [&_span]:text-xs [&_span]:font-medium [&_span]:tracking-wide [&_span]:text-white/70"
        >
          <StepTrack
            v-for="track in store.tracks"
            :key="track.id"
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
