<script setup lang="ts">
// 變體 4:新粗獷 —— 刻意的不精緻。純黃底、3px 黑框、硬邊位移陰影、零圓角,
// 按下去是真的把陰影吃掉往右下位移。全頁沒有一處漸層或柔化。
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
  <div class="min-h-full bg-[#ffe500] p-4 text-black sm:p-8">
    <div class="mx-auto flex max-w-5xl flex-col gap-6">
      <!-- 標題:壓縮字距的大寫黑體,底下一條 4px 實線 -->
      <header class="border-b-4 border-black pb-4">
        <h1 class="text-4xl leading-[0.85] font-black tracking-[-0.04em] uppercase sm:text-6xl">
          Step<br />Sequencer
        </h1>
        <p class="mt-3 text-xs font-bold tracking-[0.2em] uppercase">
          {{ store.isPlaying ? '>>> 播放中' : '--- 停止' }}
        </p>
      </header>

      <!-- 控制列:每個控制項都是一個帶硬陰影的黑框方塊 -->
      <div class="flex flex-wrap items-stretch gap-4">
        <button
          type="button"
          :disabled="store.isPlaying"
          class="border-[3px] border-black bg-[#00e0b8] px-7 py-4 text-base font-black tracking-[0.1em] uppercase shadow-[6px_6px_0_0_#000] transition-transform select-none hover:bg-[#00c9a4] focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-black active:translate-x-[6px] active:translate-y-[6px] active:shadow-none disabled:cursor-not-allowed disabled:bg-[#d6d6d6] disabled:text-black/40 disabled:active:translate-x-0 disabled:active:translate-y-0 disabled:active:shadow-[6px_6px_0_0_#000] motion-reduce:transition-none"
          @click="onPlay"
        >
          ▶ 播放
        </button>
        <button
          type="button"
          :disabled="!store.isPlaying"
          class="border-[3px] border-black bg-white px-7 py-4 text-base font-black tracking-[0.1em] uppercase shadow-[6px_6px_0_0_#000] transition-transform select-none hover:bg-[#ff5c00] hover:text-white focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-black active:translate-x-[6px] active:translate-y-[6px] active:shadow-none disabled:cursor-not-allowed disabled:bg-[#d6d6d6] disabled:text-black/40 disabled:active:translate-x-0 disabled:active:translate-y-0 disabled:active:shadow-[6px_6px_0_0_#000] motion-reduce:transition-none"
          @click="onStop"
        >
          ■ 停止
        </button>

        <label
          class="flex items-center gap-3 border-[3px] border-black bg-white px-5 shadow-[6px_6px_0_0_#000]"
        >
          <span class="text-xs font-black tracking-[0.2em] uppercase">BPM</span>
          <input
            type="number"
            :value="store.bpm"
            :min="MIN_BPM"
            :max="MAX_BPM"
            step="1"
            class="w-[4ch] [appearance:textfield] bg-transparent text-3xl font-black tabular-nums outline-none focus-visible:bg-[#ffe500] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            @change="onBpmChange"
          />
        </label>
      </div>

      <!--
        編輯區:白底黑框的大方塊,格子是零圓角的硬方塊,
        開啟為橘紅,播放頭那一整格套上黑底反白。
      -->
      <div class="overflow-x-auto border-[3px] border-black bg-white p-5 shadow-[8px_8px_0_0_#000]">
        <div
          class="flex w-max flex-col gap-3 [&_button]:size-12 [&_button]:rounded-none [&_button]:border-[3px] [&_button]:border-black [&_button]:transition-none [&_button]:focus-visible:outline-4 [&_button]:focus-visible:outline-offset-2 [&_button]:focus-visible:outline-black [&_button[aria-pressed=false]]:bg-white [&_button[aria-pressed=false]]:hover:bg-[#ffe500] [&_button[aria-pressed=true]]:bg-[#ff5c00] [&_button[aria-pressed=true]]:hover:bg-[#ff8040] [&_li:nth-child(4n+1):not(:first-child)]:ml-4 [&_li[aria-current]]:bg-black [&_li[aria-current]]:ring-0 [&_span]:w-20 [&_span]:text-sm [&_span]:font-black [&_span]:tracking-[0.1em] [&_span]:text-black [&_span]:uppercase"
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
