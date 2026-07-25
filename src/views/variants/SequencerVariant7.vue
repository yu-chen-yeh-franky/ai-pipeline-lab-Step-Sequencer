<script setup lang="ts">
// 變體 7:暗色霓虹 —— 深靛藍底 + 網格線背景,啟用的格子是會發光的青色燈,
// 播放頭是一道洋紅光柱。顏色只有兩種,其餘全部靠光暈拉開層次。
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
  <!-- 背景:深靛藍 + 兩組 40px 網格線,做出無限延伸的地平面感 -->
  <div
    class="min-h-full bg-[#05060f] bg-[linear-gradient(to_right,rgba(34,211,238,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(34,211,238,0.07)_1px,transparent_1px)] bg-[size:40px_40px] p-4 sm:p-10"
  >
    <div class="mx-auto flex max-w-5xl flex-col gap-8">
      <header class="flex flex-wrap items-baseline justify-between gap-4">
        <h1
          class="text-3xl font-bold tracking-[0.35em] text-cyan-300 uppercase [text-shadow:0_0_18px_rgba(34,211,238,0.75)] sm:text-4xl"
        >
          Sequence
        </h1>
        <span
          class="text-[11px] tracking-[0.4em] uppercase transition-colors motion-reduce:transition-none"
          :class="
            store.isPlaying
              ? 'text-fuchsia-400 [text-shadow:0_0_14px_rgba(232,121,249,0.8)]'
              : 'text-cyan-900'
          "
          >{{ store.isPlaying ? '● live' : '○ idle' }}</span
        >
      </header>

      <!-- 控制列:發光外框的膠囊按鈕,BPM 是一組會呼吸的青色數字 -->
      <div class="flex flex-wrap items-center gap-5">
        <button
          type="button"
          :disabled="store.isPlaying"
          class="rounded-full border border-cyan-400/70 bg-cyan-400/10 px-8 py-3 text-xs font-semibold tracking-[0.3em] text-cyan-200 uppercase shadow-[0_0_20px_rgba(34,211,238,0.35),inset_0_0_18px_rgba(34,211,238,0.2)] transition-all select-none hover:bg-cyan-400/25 hover:shadow-[0_0_32px_rgba(34,211,238,0.6)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300 disabled:cursor-not-allowed disabled:border-white/10 disabled:bg-transparent disabled:text-white/25 disabled:shadow-none motion-reduce:transition-none"
          @click="onPlay"
        >
          Play
        </button>
        <button
          type="button"
          :disabled="!store.isPlaying"
          class="rounded-full border border-fuchsia-400/70 bg-fuchsia-400/10 px-8 py-3 text-xs font-semibold tracking-[0.3em] text-fuchsia-200 uppercase shadow-[0_0_20px_rgba(232,121,249,0.35),inset_0_0_18px_rgba(232,121,249,0.2)] transition-all select-none hover:bg-fuchsia-400/25 hover:shadow-[0_0_32px_rgba(232,121,249,0.6)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-fuchsia-300 disabled:cursor-not-allowed disabled:border-white/10 disabled:bg-transparent disabled:text-white/25 disabled:shadow-none motion-reduce:transition-none"
          @click="onStop"
        >
          Stop
        </button>

        <label class="ml-auto flex items-baseline gap-3">
          <span class="text-[10px] tracking-[0.4em] text-cyan-700 uppercase">tempo</span>
          <input
            type="number"
            :value="store.bpm"
            :min="MIN_BPM"
            :max="MAX_BPM"
            step="1"
            class="w-[3.5ch] [appearance:textfield] bg-transparent text-right text-4xl font-light text-cyan-300 tabular-nums outline-none [text-shadow:0_0_20px_rgba(34,211,238,0.7)] focus-visible:text-white [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            @change="onBpmChange"
          />
        </label>
      </div>

      <!--
        編輯區:格子是暗到幾乎看不見的空槽,亮起時才是霓虹燈;
        播放頭用 li 的背景做成一道貫穿的洋紅光柱。
      -->
      <div class="overflow-x-auto rounded-xl border border-cyan-400/15 bg-black/40 p-6">
        <div
          class="flex w-max flex-col gap-2 [&_button]:size-11 [&_button]:rounded-sm [&_button]:border [&_button]:transition-all [&_button]:focus-visible:outline-2 [&_button]:focus-visible:outline-offset-2 [&_button]:focus-visible:outline-cyan-300 [&_button]:motion-reduce:transition-none [&_button[aria-pressed=false]]:border-cyan-400/20 [&_button[aria-pressed=false]]:bg-cyan-400/[0.04] [&_button[aria-pressed=false]]:hover:border-cyan-400/50 [&_button[aria-pressed=true]]:border-cyan-300 [&_button[aria-pressed=true]]:bg-cyan-400 [&_button[aria-pressed=true]]:shadow-[0_0_22px_rgba(34,211,238,0.9),inset_0_0_10px_rgba(255,255,255,0.6)] [&_li:nth-child(4n+1):not(:first-child)]:ml-4 [&_li[aria-current]]:rounded-sm [&_li[aria-current]]:bg-fuchsia-500/25 [&_li[aria-current]]:shadow-[0_0_26px_rgba(232,121,249,0.65)] [&_li[aria-current]]:ring-1 [&_li[aria-current]]:ring-fuchsia-400 [&_span]:w-20 [&_span]:text-[11px] [&_span]:tracking-[0.28em] [&_span]:text-cyan-600 [&_span]:uppercase"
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
