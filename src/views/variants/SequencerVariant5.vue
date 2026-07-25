<script setup lang="ts">
// 變體 5:觸控優先 —— 版面骨架改成「可捲動的編輯區 + 釘在底部的操作列」,
// 所有控制都落在單手拇指構得到的範圍。BPM 改用大滑桿,格子放大到 56px。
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
  <div class="flex min-h-full flex-col bg-neutral-50">
    <!-- 內容區:只有這一塊會捲動,底部留白讓最後一軌不被操作列蓋住 -->
    <div class="flex-1 px-4 pt-5 pb-6">
      <h1 class="text-2xl font-semibold tracking-tight text-neutral-900">Sequencer</h1>
      <p class="mt-1 text-sm text-neutral-500">點格子排節奏,下方調整速度與播放。</p>

      <!-- 每軌一張卡,名稱在上、格子在下,格子放大到好按的尺寸 -->
      <div class="mt-5 flex flex-col gap-4">
        <section
          v-for="track in store.tracks"
          :key="track.id"
          class="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-neutral-200"
        >
          <div class="overflow-x-auto">
            <div
              class="w-max [&_button]:size-14 [&_button]:rounded-xl [&_button]:border-0 [&_button]:transition-transform [&_button]:focus-visible:outline-3 [&_button]:focus-visible:outline-offset-2 [&_button]:focus-visible:outline-indigo-600 [&_button]:active:scale-90 [&_button]:motion-reduce:transition-none [&_button[aria-pressed=false]]:bg-neutral-100 [&_button[aria-pressed=false]]:hover:bg-neutral-200 [&_button[aria-pressed=true]]:bg-indigo-500 [&_button[aria-pressed=true]]:hover:bg-indigo-400 [&_div[role=group]]:flex-col [&_div[role=group]]:items-start [&_div[role=group]]:gap-3 [&_li:nth-child(4n+1):not(:first-child)]:ml-4 [&_li[aria-current]]:ring-3 [&_li[aria-current]]:ring-indigo-300 [&_span]:w-auto [&_span]:text-base [&_span]:font-semibold [&_span]:text-neutral-800"
            >
              <StepTrack
                :steps="track.steps"
                :current-step="store.currentStep"
                :track-name="track.name"
                @toggle-step="(stepIndex) => store.toggleStep(track.id, stepIndex)"
              />
            </div>
          </div>
        </section>
      </div>
    </div>

    <!-- 操作列:黏在視窗底部,兩顆大圓鈕 + 一條粗滑桿,全部 ≥56px -->
    <div
      class="sticky bottom-0 z-10 flex flex-col gap-4 border-t border-neutral-200 bg-white/95 px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] backdrop-blur"
    >
      <label class="flex items-center gap-4">
        <span class="w-14 text-3xl font-bold text-neutral-900 tabular-nums">{{ store.bpm }}</span>
        <input
          type="range"
          :value="store.bpm"
          :min="MIN_BPM"
          :max="MAX_BPM"
          step="1"
          aria-label="BPM"
          class="h-3 flex-1 cursor-pointer appearance-none rounded-full bg-neutral-200 accent-indigo-500 outline-none focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-indigo-600"
          @change="onBpmChange"
        />
        <span class="text-xs font-medium tracking-widest text-neutral-400 uppercase">bpm</span>
      </label>

      <div class="flex gap-3">
        <button
          type="button"
          :disabled="store.isPlaying"
          class="flex h-14 flex-1 items-center justify-center gap-2 rounded-2xl bg-indigo-600 text-base font-semibold text-white transition-transform select-none hover:bg-indigo-500 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 active:scale-[0.97] disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-400 disabled:active:scale-100 motion-reduce:transition-none"
          @click="onPlay"
        >
          ▶ 播放
        </button>
        <button
          type="button"
          :disabled="!store.isPlaying"
          class="flex h-14 flex-1 items-center justify-center gap-2 rounded-2xl bg-neutral-900 text-base font-semibold text-white transition-transform select-none hover:bg-neutral-700 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 active:scale-[0.97] disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-400 disabled:active:scale-100 motion-reduce:transition-none"
          @click="onStop"
        >
          ■ 停止
        </button>
      </div>
    </div>
  </div>
</template>
