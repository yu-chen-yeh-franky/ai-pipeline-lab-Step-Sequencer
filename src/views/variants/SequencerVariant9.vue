<script setup lang="ts">
// 變體 9:終端機 —— 整頁只有一種字體(等寬)與一種顏色(磷光綠)。
// 控制項寫成 [ PLAY ] 這種指令樣式,狀態列像 shell 的 prompt。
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
  <div class="min-h-full bg-[#04120a] p-4 font-mono text-[#4ade80] sm:p-8">
    <div class="mx-auto flex max-w-4xl flex-col gap-6">
      <!-- 標頭:模仿程式啟動時印出的版本資訊 -->
      <header class="border border-[#4ade80]/40 p-3 text-xs leading-relaxed">
        <h1 class="text-sm font-bold tracking-widest">SEQ v0.0 — 16-STEP PATTERN EDITOR</h1>
        <p class="mt-1 text-[#4ade80]/60">
          tracks={{ store.tracks.length }} tempo={{ store.bpm }} state={{
            store.isPlaying ? 'RUNNING' : 'HALTED'
          }}
        </p>
      </header>

      <!-- 指令列:純文字按鈕,前面掛一個 prompt 符號 -->
      <div class="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
        <span class="text-[#4ade80]/50" aria-hidden="true">$</span>
        <button
          type="button"
          :disabled="store.isPlaying"
          class="tracking-widest transition-colors select-none hover:bg-[#4ade80] hover:text-[#04120a] focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#4ade80] disabled:cursor-not-allowed disabled:text-[#4ade80]/25 disabled:hover:bg-transparent disabled:hover:text-[#4ade80]/25 motion-reduce:transition-none"
          @click="onPlay"
        >
          [ PLAY ]
        </button>
        <button
          type="button"
          :disabled="!store.isPlaying"
          class="tracking-widest transition-colors select-none hover:bg-[#4ade80] hover:text-[#04120a] focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#4ade80] disabled:cursor-not-allowed disabled:text-[#4ade80]/25 disabled:hover:bg-transparent disabled:hover:text-[#4ade80]/25 motion-reduce:transition-none"
          @click="onStop"
        >
          [ STOP ]
        </button>

        <label class="flex items-center gap-2 tracking-widest">
          <span>--bpm=</span>
          <input
            type="number"
            :value="store.bpm"
            :min="MIN_BPM"
            :max="MAX_BPM"
            step="1"
            class="w-[4ch] [appearance:textfield] border-b border-[#4ade80]/40 bg-transparent text-sm text-[#4ade80] tabular-nums outline-none focus-visible:border-[#4ade80] focus-visible:bg-[#4ade80]/10 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            @change="onBpmChange"
          />
        </label>

        <!-- 游標:播放中才閃爍,遵守 reduce-motion -->
        <span
          class="ml-auto inline-block h-4 w-2 bg-[#4ade80] motion-reduce:animate-none"
          :class="store.isPlaying ? 'animate-pulse' : 'opacity-30'"
          aria-hidden="true"
        ></span>
      </div>

      <!--
        矩陣:格子縮成 24px 的字元方塊,關閉是空框、開啟是實心綠,
        播放頭那一欄整格反白。
      -->
      <div class="overflow-x-auto border border-[#4ade80]/40 p-4">
        <div
          class="flex w-max flex-col gap-1.5 [&_button]:size-6 [&_button]:rounded-none [&_button]:border [&_button]:transition-none [&_button]:focus-visible:outline-1 [&_button]:focus-visible:outline-offset-1 [&_button]:focus-visible:outline-[#4ade80] [&_button[aria-pressed=false]]:border-[#4ade80]/30 [&_button[aria-pressed=false]]:bg-transparent [&_button[aria-pressed=false]]:hover:border-[#4ade80] [&_button[aria-pressed=true]]:border-[#4ade80] [&_button[aria-pressed=true]]:bg-[#4ade80] [&_button[aria-pressed=true]]:hover:bg-[#4ade80]/70 [&_li:nth-child(4n+1):not(:first-child)]:ml-2.5 [&_li[aria-current]]:bg-[#4ade80]/30 [&_li[aria-current]]:ring-0 [&_ol]:gap-0.5 [&_span]:w-16 [&_span]:text-[11px] [&_span]:tracking-widest [&_span]:text-[#4ade80]/70 [&_span]:uppercase"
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

      <p class="text-[11px] text-[#4ade80]/45">
        提示:點任一格切換該步;Tab 逐格聚焦,Space 或 Enter 切換。
      </p>
    </div>
  </div>
</template>
