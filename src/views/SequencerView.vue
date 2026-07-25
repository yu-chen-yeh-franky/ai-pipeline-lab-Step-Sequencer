<script setup lang="ts">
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
  <div class="flex flex-col gap-6 p-6">
    <h1 class="text-xl font-bold text-gray-800">Step Sequencer</h1>

    <!-- 控制列:播放/停止 + BPM -->
    <div class="flex flex-wrap items-center gap-4">
      <button
        type="button"
        :disabled="store.isPlaying"
        class="rounded-md border border-emerald-500 bg-emerald-400 px-4 py-2 text-sm font-bold text-white transition-colors select-none hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40"
        @click="onPlay"
      >
        ▶ 播放
      </button>
      <button
        type="button"
        :disabled="!store.isPlaying"
        class="rounded-md border border-gray-300 bg-gray-100 px-4 py-2 text-sm font-bold text-gray-600 transition-colors select-none hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
        @click="onStop"
      >
        ■ 停止
      </button>

      <label class="flex items-center gap-2 text-sm font-medium text-gray-600">
        BPM
        <input
          type="number"
          :value="store.bpm"
          :min="MIN_BPM"
          :max="MAX_BPM"
          step="1"
          class="w-20 rounded-md border border-gray-300 bg-white px-2 py-1 text-center text-base font-bold text-gray-800 tabular-nums outline-none"
          @change="onBpmChange"
        />
      </label>
    </div>

    <!-- 格狀編輯區:小螢幕時可水平捲動,每 4 步以較大間距分組 -->
    <div class="overflow-x-auto">
      <div class="flex w-max flex-col gap-2 [&_li:nth-child(4n+1):not(:first-child)]:ml-3">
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
</template>
