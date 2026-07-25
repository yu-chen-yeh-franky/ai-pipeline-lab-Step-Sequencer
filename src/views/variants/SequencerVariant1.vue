<script setup lang="ts">
// 變體 1:擬物硬體 —— 致敬實體 groovebox。深色機殼、實體按鍵、LCD 讀數,
// 格狀編輯區沉在一塊內凹的面板裡,上方以 LED 節拍尺標示 1–16 步。
import StepTrack from '@/components/sequencer/StepTrack.vue';
import { useAudioEngine } from '@/composables/useAudioEngine';
import { MAX_BPM, MIN_BPM, STEP_COUNT, useSequencerStore } from '@/stores/sequencer';

const store = useSequencerStore();
const audioEngine = useAudioEngine();

// 純 UI 用:節拍尺的刻度,與格狀編輯區逐格對齊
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
  <div class="min-h-full bg-[#141416] p-4 sm:p-8">
    <!-- 機殼:上亮下暗的漸層 + 內緣高光,做出金屬面板的厚度 -->
    <div
      class="mx-auto flex max-w-5xl flex-col gap-6 rounded-2xl border-t border-white/15 bg-gradient-to-b from-[#33333a] to-[#1b1b1f] p-5 shadow-[0_24px_70px_-20px_rgba(0,0,0,0.95)] sm:p-7"
    >
      <!-- 銘板:機型名 + 電源指示燈 -->
      <div class="flex items-end justify-between gap-4 border-b border-black/50 pb-4">
        <div>
          <h1 class="font-mono text-2xl font-bold tracking-[0.3em] text-neutral-200">FR-16</h1>
          <p class="mt-1 font-mono text-[10px] tracking-[0.25em] text-neutral-500 uppercase">
            Rhythm Composer
          </p>
        </div>
        <div class="flex items-center gap-2">
          <span
            class="size-2.5 rounded-full transition-shadow motion-reduce:transition-none"
            :class="
              store.isPlaying
                ? 'bg-red-500 shadow-[0_0_10px_2px_rgba(239,68,68,0.85)]'
                : 'bg-red-950 ring-1 ring-black/70'
            "
            aria-hidden="true"
          ></span>
          <span
            class="font-mono text-[10px] tracking-[0.25em] uppercase"
            :class="store.isPlaying ? 'text-red-400' : 'text-neutral-600'"
            >{{ store.isPlaying ? 'Running' : 'Standby' }}</span
          >
        </div>
      </div>

      <!-- 控制面板:實體按鍵 + LCD 讀數 -->
      <div class="flex flex-wrap items-center gap-4">
        <button
          type="button"
          :disabled="store.isPlaying"
          class="h-12 w-24 rounded-md border-t border-white/25 bg-gradient-to-b from-[#4d4d57] to-[#2c2c33] font-mono text-xs font-bold tracking-[0.2em] text-emerald-300 uppercase shadow-[0_4px_0_0_#0d0d0f,0_7px_12px_-3px_rgba(0,0,0,0.85)] transition-all select-none hover:from-[#595964] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 active:translate-y-[3px] active:shadow-[0_1px_0_0_#0d0d0f] disabled:cursor-not-allowed disabled:opacity-35 disabled:active:translate-y-0 disabled:active:shadow-[0_4px_0_0_#0d0d0f] motion-reduce:transition-none"
          @click="onPlay"
        >
          ▶ Play
        </button>
        <button
          type="button"
          :disabled="!store.isPlaying"
          class="h-12 w-24 rounded-md border-t border-white/25 bg-gradient-to-b from-[#4d4d57] to-[#2c2c33] font-mono text-xs font-bold tracking-[0.2em] text-neutral-300 uppercase shadow-[0_4px_0_0_#0d0d0f,0_7px_12px_-3px_rgba(0,0,0,0.85)] transition-all select-none hover:from-[#595964] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-300 active:translate-y-[3px] active:shadow-[0_1px_0_0_#0d0d0f] disabled:cursor-not-allowed disabled:opacity-35 disabled:active:translate-y-0 disabled:active:shadow-[0_4px_0_0_#0d0d0f] motion-reduce:transition-none"
          @click="onStop"
        >
          ■ Stop
        </button>

        <!-- LCD:琥珀色數字壓在深色玻璃上,輸入框本身就是讀數 -->
        <label
          class="ml-auto flex items-baseline gap-3 rounded-md border-b border-white/10 bg-[#100f0a] px-4 py-2.5 shadow-[inset_0_2px_6px_rgba(0,0,0,0.9)]"
        >
          <span class="font-mono text-[10px] tracking-[0.25em] text-amber-600/80 uppercase"
            >Tempo</span
          >
          <input
            type="number"
            :value="store.bpm"
            :min="MIN_BPM"
            :max="MAX_BPM"
            step="1"
            class="w-[3.5rem] [appearance:textfield] bg-transparent text-right font-mono text-3xl leading-none font-bold text-amber-400 tabular-nums outline-none focus-visible:text-amber-300 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            @change="onBpmChange"
          />
          <span class="font-mono text-[10px] tracking-[0.2em] text-amber-600/80 uppercase">bpm</span>
        </label>
      </div>

      <!-- 內凹的編輯井:節拍尺與音軌共用同一個橫向捲動區,刻度才會對齊 -->
      <div
        class="overflow-x-auto rounded-lg bg-[#0c0c0e] p-4 shadow-[inset_0_3px_10px_rgba(0,0,0,0.9)]"
      >
        <div class="flex w-max flex-col gap-3">
          <!-- 節拍尺:左側 4rem 名稱欄 + 0.75rem 間距,每格 3.25rem,與 StepTrack 逐格對齊 -->
          <div
            class="flex gap-1 pl-[4.75rem] [&>span:nth-child(4n+1):not(:first-child)]:ml-3"
            aria-hidden="true"
          >
            <span
              v-for="number in stepNumbers"
              :key="number"
              class="w-13 text-center font-mono text-[10px] tabular-nums"
              :class="
                (number - 1) % 4 === 0
                  ? 'font-bold text-amber-500'
                  : 'text-neutral-600'
              "
              >{{ number }}</span
            >
          </div>

          <!-- 橡膠打擊墊:亮起時是琥珀色 LED,播放頭那一格整個發光 -->
          <div
            class="flex flex-col gap-2 [&_button]:size-12 [&_button]:rounded-lg [&_button]:border-0 [&_button]:shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] [&_button]:transition-all [&_button]:focus-visible:outline-2 [&_button]:focus-visible:outline-offset-2 [&_button]:focus-visible:outline-amber-400 [&_button]:motion-reduce:transition-none [&_button[aria-pressed=false]]:bg-[#35353d] [&_button[aria-pressed=false]]:hover:bg-[#43434d] [&_button[aria-pressed=true]]:bg-amber-400 [&_button[aria-pressed=true]]:shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_0_14px_rgba(251,191,36,0.55)] [&_button[aria-pressed=true]]:hover:bg-amber-300 [&_li:nth-child(4n+1):not(:first-child)]:ml-3 [&_li[aria-current]]:bg-amber-400/15 [&_li[aria-current]]:ring-1 [&_li[aria-current]]:ring-amber-400/70 [&_span]:font-mono [&_span]:text-[11px] [&_span]:tracking-[0.15em] [&_span]:text-neutral-400 [&_span]:uppercase"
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
  </div>
</template>
