<script setup lang="ts">
// 變體 6:卡片分區 —— 每個功能群一張卡,卡有標題與一句說明,
// 邊界靠留白與淺色 ring 建立,像設定頁而不是樂器。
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
  <div class="min-h-full bg-slate-100 p-4 sm:p-8">
    <div class="mx-auto flex max-w-4xl flex-col gap-5">
      <header class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-2xl font-semibold text-slate-900">Step Sequencer</h1>
          <p class="mt-1 text-sm text-slate-500">三軌鼓機,一次一小節十六步。</p>
        </div>
        <span
          class="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-slate-600 ring-1 ring-slate-200"
        >
          <span
            class="size-2 rounded-full"
            :class="store.isPlaying ? 'bg-emerald-500' : 'bg-slate-300'"
            aria-hidden="true"
          ></span>
          {{ store.isPlaying ? '播放中' : '已停止' }}
        </span>
      </header>

      <!-- 兩張並排的控制卡:走帶一張、速度一張,各自有標題與說明 -->
      <div class="grid gap-5 sm:grid-cols-2">
        <section class="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <h2 class="text-sm font-semibold text-slate-900">走帶控制</h2>
          <p class="mt-1 text-xs text-slate-500">播放會從第一步開始推進播放頭。</p>
          <div class="mt-4 flex gap-3">
            <button
              type="button"
              :disabled="store.isPlaying"
              class="flex-1 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors select-none hover:bg-emerald-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 motion-reduce:transition-none"
              @click="onPlay"
            >
              ▶ 播放
            </button>
            <button
              type="button"
              :disabled="!store.isPlaying"
              class="flex-1 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 ring-1 ring-slate-300 transition-colors select-none ring-inset hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500 disabled:cursor-not-allowed disabled:text-slate-300 disabled:ring-slate-200 motion-reduce:transition-none"
              @click="onStop"
            >
              ■ 停止
            </button>
          </div>
        </section>

        <section class="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <h2 class="text-sm font-semibold text-slate-900">速度</h2>
          <p class="mt-1 text-xs text-slate-500">
            可設定 {{ MIN_BPM }}–{{ MAX_BPM }},超出會自動夾回範圍。
          </p>
          <label class="mt-4 flex items-baseline gap-2">
            <input
              type="number"
              :value="store.bpm"
              :min="MIN_BPM"
              :max="MAX_BPM"
              step="1"
              class="w-24 rounded-lg border-0 bg-slate-50 px-3 py-2 text-2xl font-semibold text-slate-900 tabular-nums ring-1 ring-slate-200 outline-none ring-inset focus-visible:ring-2 focus-visible:ring-emerald-600"
              @change="onBpmChange"
            />
            <span class="text-sm font-medium text-slate-500">BPM</span>
          </label>
        </section>
      </div>

      <!-- Pattern 卡:標題列與格狀區之間拉一條分隔線 -->
      <section class="rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
        <div class="border-b border-slate-200 px-5 py-4">
          <h2 class="text-sm font-semibold text-slate-900">Pattern</h2>
          <p class="mt-1 text-xs text-slate-500">點任一格切換該步是否發聲。</p>
        </div>
        <div class="overflow-x-auto p-5">
          <div
            class="flex w-max flex-col gap-2.5 [&_button]:size-11 [&_button]:rounded-lg [&_button]:border-0 [&_button]:ring-1 [&_button]:transition-colors [&_button]:ring-inset [&_button]:focus-visible:outline-2 [&_button]:focus-visible:outline-offset-2 [&_button]:focus-visible:outline-emerald-600 [&_button]:motion-reduce:transition-none [&_button[aria-pressed=false]]:bg-slate-50 [&_button[aria-pressed=false]]:ring-slate-200 [&_button[aria-pressed=false]]:hover:bg-slate-100 [&_button[aria-pressed=true]]:bg-emerald-500 [&_button[aria-pressed=true]]:ring-emerald-600 [&_button[aria-pressed=true]]:hover:bg-emerald-400 [&_li:nth-child(4n+1):not(:first-child)]:ml-3.5 [&_li[aria-current]]:ring-2 [&_li[aria-current]]:ring-slate-900 [&_span]:w-16 [&_span]:text-sm [&_span]:font-medium [&_span]:text-slate-700"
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
      </section>
    </div>
  </div>
</template>
