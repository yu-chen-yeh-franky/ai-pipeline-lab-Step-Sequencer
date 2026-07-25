<script setup lang="ts">
// 變體 13:玩具化 —— 糖果色、超大圓角、按下去會彈,音軌用 emoji 當識別。
// 目標是「一看就知道可以亂按」,適合完全沒碰過鼓機的人。
import StepTrack from '@/components/sequencer/StepTrack.vue';
import { useAudioEngine } from '@/composables/useAudioEngine';
import { MAX_BPM, MIN_BPM, useSequencerStore } from '@/stores/sequencer';
import type { SequencerTrackId } from '@/types/sequencer';

const store = useSequencerStore();
const audioEngine = useAudioEngine();

// 純 UI 用:每軌一個 emoji 與糖果色
const TRACK_STYLE: Record<SequencerTrackId, { emoji: string; cell: string; chip: string }> = {
  kick: {
    emoji: '🥁',
    cell: '[&_button[aria-pressed=true]]:bg-rose-400 [&_button[aria-pressed=true]]:hover:bg-rose-300',
    chip: 'bg-rose-100 text-rose-700',
  },
  snare: {
    emoji: '👏',
    cell: '[&_button[aria-pressed=true]]:bg-amber-400 [&_button[aria-pressed=true]]:hover:bg-amber-300',
    chip: 'bg-amber-100 text-amber-700',
  },
  hihat: {
    emoji: '✨',
    cell: '[&_button[aria-pressed=true]]:bg-sky-400 [&_button[aria-pressed=true]]:hover:bg-sky-300',
    chip: 'bg-sky-100 text-sky-700',
  },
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
  <div class="min-h-full bg-gradient-to-b from-violet-100 via-rose-50 to-amber-50 p-4 sm:p-10">
    <div class="mx-auto flex max-w-4xl flex-col gap-7">
      <header class="text-center">
        <h1 class="text-3xl font-extrabold tracking-tight text-violet-900 sm:text-4xl">
          來做一段節奏 🎵
        </h1>
        <p class="mt-2 text-sm font-medium text-violet-500">按亮圓點,再按播放聽聽看。</p>
      </header>

      <!-- 控制列:兩顆胖胖的圓角鈕 + 一個大數字速度盤 -->
      <div
        class="flex flex-wrap items-center justify-center gap-4 rounded-[2rem] bg-white/80 p-5 shadow-[0_10px_30px_-12px_rgba(124,58,237,0.4)]"
      >
        <button
          type="button"
          :disabled="store.isPlaying"
          class="rounded-full bg-violet-500 px-8 py-4 text-lg font-extrabold text-white shadow-[0_6px_0_0_#6d28d9] transition-transform select-none hover:bg-violet-400 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-violet-700 active:translate-y-[3px] active:shadow-[0_3px_0_0_#6d28d9] disabled:cursor-not-allowed disabled:bg-violet-200 disabled:text-white/70 disabled:shadow-[0_6px_0_0_#ddd6fe] disabled:active:translate-y-0 motion-reduce:transition-none"
          @click="onPlay"
        >
          ▶ 播放
        </button>
        <button
          type="button"
          :disabled="!store.isPlaying"
          class="rounded-full bg-rose-400 px-8 py-4 text-lg font-extrabold text-white shadow-[0_6px_0_0_#be123c] transition-transform select-none hover:bg-rose-300 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-rose-600 active:translate-y-[3px] active:shadow-[0_3px_0_0_#be123c] disabled:cursor-not-allowed disabled:bg-rose-200 disabled:text-white/70 disabled:shadow-[0_6px_0_0_#fecdd3] disabled:active:translate-y-0 motion-reduce:transition-none"
          @click="onStop"
        >
          ■ 停止
        </button>

        <label class="flex items-center gap-3 rounded-full bg-amber-100 px-6 py-3">
          <span class="text-2xl" aria-hidden="true">🐢</span>
          <input
            type="number"
            :value="store.bpm"
            :min="MIN_BPM"
            :max="MAX_BPM"
            step="1"
            aria-label="速度 BPM"
            class="w-[3.5ch] [appearance:textfield] bg-transparent text-center text-3xl font-extrabold text-amber-700 tabular-nums outline-none focus-visible:text-amber-900 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            @change="onBpmChange"
          />
          <span class="text-2xl" aria-hidden="true">🐇</span>
        </label>
      </div>

      <!-- 每軌一列泡泡:emoji 標籤在左,圓點格子在右 -->
      <div class="flex flex-col gap-4">
        <div
          v-for="track in store.tracks"
          :key="track.id"
          class="flex items-center gap-4 rounded-[1.75rem] bg-white/85 p-4 shadow-[0_8px_24px_-14px_rgba(124,58,237,0.45)]"
        >
          <span
            class="flex shrink-0 items-center gap-2 rounded-full px-3 py-1.5 text-sm font-bold"
            :class="TRACK_STYLE[track.id].chip"
          >
            <span class="text-lg" aria-hidden="true">{{ TRACK_STYLE[track.id].emoji }}</span>
            {{ track.name }}
          </span>

          <div class="min-w-0 flex-1 overflow-x-auto">
            <div
              :class="[
                TRACK_STYLE[track.id].cell,
                'w-max [&_button]:size-11 [&_button]:rounded-full [&_button]:border-0 [&_button]:transition-transform [&_button]:focus-visible:outline-3 [&_button]:focus-visible:outline-offset-2 [&_button]:focus-visible:outline-violet-600 [&_button]:hover:scale-110 [&_button]:active:scale-90 [&_button]:motion-reduce:transition-none [&_button[aria-pressed=false]]:bg-violet-100 [&_button[aria-pressed=false]]:hover:bg-violet-200 [&_li:nth-child(4n+1):not(:first-child)]:ml-4 [&_li[aria-current]]:rounded-full [&_li[aria-current]]:bg-violet-200 [&_li[aria-current]]:ring-4 [&_li[aria-current]]:ring-violet-400 [&_span]:hidden',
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
      </div>

      <p class="text-center text-sm font-bold text-violet-400">
        {{ store.isPlaying ? '正在播放中 🎧' : '按播放開始 👆' }}
      </p>
    </div>
  </div>
</template>
