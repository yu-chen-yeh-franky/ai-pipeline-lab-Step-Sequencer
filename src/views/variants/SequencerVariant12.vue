<script setup lang="ts">
// 變體 12:資料矩陣 —— 把 pattern 當成一張熱圖來讀:上方是步數軸、左邊是類別軸,
// 右邊掛每軌的密度長條。語彙全部來自圖表(軸、刻度、圖例),不是樂器。
import { computed } from 'vue';

import StepTrack from '@/components/sequencer/StepTrack.vue';
import { useAudioEngine } from '@/composables/useAudioEngine';
import { MAX_BPM, MIN_BPM, STEP_COUNT, useSequencerStore } from '@/stores/sequencer';

const store = useSequencerStore();
const audioEngine = useAudioEngine();

// 純 UI 用:步數軸刻度
const stepNumbers = Array.from({ length: STEP_COUNT }, (_, index) => index + 1);

// 純 UI 用:每軌開啟的步數與佔比,只讀 store,不寫入
const trackStats = computed(() =>
  store.tracks.map((track) => {
    const active = track.steps.filter(Boolean).length;
    return { id: track.id, name: track.name, active, ratio: active / track.steps.length };
  }),
);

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
  <div class="min-h-full bg-white p-4 text-zinc-800 sm:p-10">
    <div class="mx-auto flex max-w-5xl flex-col gap-8">
      <header class="flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200 pb-4">
        <div>
          <p class="text-[11px] font-medium tracking-[0.18em] text-zinc-400 uppercase">
            Onset matrix
          </p>
          <h1 class="mt-1 text-xl font-semibold text-zinc-900">3 軌 × {{ STEP_COUNT }} 步</h1>
        </div>

        <!-- 控制項壓成一行細小的表單欄位,不搶圖表的視覺重心 -->
        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            :disabled="store.isPlaying"
            class="rounded border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors select-none hover:border-zinc-500 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-zinc-900 disabled:cursor-not-allowed disabled:text-zinc-300 motion-reduce:transition-none"
            @click="onPlay"
          >
            ▶ 播放
          </button>
          <button
            type="button"
            :disabled="!store.isPlaying"
            class="rounded border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors select-none hover:border-zinc-500 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-zinc-900 disabled:cursor-not-allowed disabled:text-zinc-300 motion-reduce:transition-none"
            @click="onStop"
          >
            ■ 停止
          </button>
          <label class="flex items-center gap-1.5 text-xs text-zinc-500">
            BPM
            <input
              type="number"
              :value="store.bpm"
              :min="MIN_BPM"
              :max="MAX_BPM"
              step="1"
              class="w-16 rounded border border-zinc-300 px-2 py-1.5 text-xs font-medium text-zinc-900 tabular-nums outline-none focus-visible:border-zinc-900"
              @change="onBpmChange"
            />
          </label>
        </div>
      </header>

      <div class="flex flex-wrap items-start gap-8">
        <!-- 熱圖本體:上方 x 軸刻度與格子逐格對齊(左側 5rem 名稱欄 + 0.75rem 間距) -->
        <div class="min-w-0 flex-1 overflow-x-auto">
          <div class="w-max">
            <div
              class="flex gap-1 pb-2 pl-[5.75rem] [&>span:nth-child(4n+1):not(:first-child)]:ml-2.5"
              aria-hidden="true"
            >
              <span
                v-for="number in stepNumbers"
                :key="number"
                class="w-9 text-center text-[10px] tabular-nums"
                :class="(number - 1) % 4 === 0 ? 'font-semibold text-zinc-600' : 'text-zinc-300'"
                >{{ number }}</span
              >
            </div>

            <div
              class="flex flex-col gap-1 [&_button]:size-9 [&_button]:rounded-[2px] [&_button]:border [&_button]:transition-colors [&_button]:focus-visible:outline-2 [&_button]:focus-visible:outline-offset-1 [&_button]:focus-visible:outline-zinc-900 [&_button]:motion-reduce:transition-none [&_button[aria-pressed=false]]:border-zinc-200 [&_button[aria-pressed=false]]:bg-zinc-50 [&_button[aria-pressed=false]]:hover:bg-zinc-100 [&_button[aria-pressed=true]]:border-zinc-900 [&_button[aria-pressed=true]]:bg-zinc-900 [&_button[aria-pressed=true]]:hover:bg-zinc-700 [&_li:nth-child(4n+1):not(:first-child)]:ml-2.5 [&_li[aria-current]]:bg-sky-100 [&_li[aria-current]]:ring-1 [&_li[aria-current]]:ring-sky-500 [&_span]:w-20 [&_span]:text-right [&_span]:text-[11px] [&_span]:font-medium [&_span]:text-zinc-500"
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

            <p class="pt-3 pl-[5.75rem] text-[10px] tracking-[0.15em] text-zinc-400 uppercase">
              step index
            </p>
          </div>
        </div>

        <!-- 側欄:每軌密度長條 + 圖例,純顯示 -->
        <aside class="w-56 shrink-0 border-l border-zinc-200 pl-6">
          <h2 class="text-[11px] font-medium tracking-[0.18em] text-zinc-400 uppercase">Density</h2>
          <dl class="mt-3 flex flex-col gap-3">
            <div v-for="stat in trackStats" :key="stat.id">
              <div class="flex items-baseline justify-between">
                <dt class="text-xs font-medium text-zinc-700">{{ stat.name }}</dt>
                <dd class="text-[11px] text-zinc-500 tabular-nums">
                  {{ stat.active }}/{{ STEP_COUNT }}
                </dd>
              </div>
              <div class="mt-1 h-1.5 w-full bg-zinc-100">
                <div
                  class="h-full bg-zinc-900 transition-[width] motion-reduce:transition-none"
                  :style="{ width: `${stat.ratio * 100}%` }"
                ></div>
              </div>
            </div>
          </dl>

          <h2 class="mt-6 text-[11px] font-medium tracking-[0.18em] text-zinc-400 uppercase">
            Legend
          </h2>
          <ul class="mt-2 flex flex-col gap-1.5 text-[11px] text-zinc-600">
            <li class="flex items-center gap-2">
              <span class="size-3 rounded-[2px] bg-zinc-900" aria-hidden="true"></span>發聲
            </li>
            <li class="flex items-center gap-2">
              <span
                class="size-3 rounded-[2px] border border-zinc-200 bg-zinc-50"
                aria-hidden="true"
              ></span
              >靜音
            </li>
            <li class="flex items-center gap-2">
              <span
                class="size-3 rounded-[2px] bg-sky-100 ring-1 ring-sky-500"
                aria-hidden="true"
              ></span
              >播放頭
            </li>
          </ul>
        </aside>
      </div>
    </div>
  </div>
</template>
