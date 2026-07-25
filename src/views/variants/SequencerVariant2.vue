<script setup lang="ts">
// 變體 2:極簡排版驅動 —— 白紙黑墨,沒有一個邊框或色塊。
// 速度本身就是標題:BPM 直接以巨大的數字當主視覺,而且可以就地編輯。
// 格子退成音符點,節拍以小節線分隔,整頁只留播放頭一個暖色。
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
  <div class="min-h-full bg-white px-6 py-10 text-neutral-900 sm:px-12 sm:py-16">
    <div class="mx-auto flex max-w-4xl flex-col gap-14 sm:gap-20">
      <!-- 主視覺:速度即標題。左邊是可直接編輯的巨大數字,右邊是文字化的走帶控制 -->
      <header class="flex flex-wrap items-end justify-between gap-x-10 gap-y-8">
        <label class="block">
          <input
            type="number"
            :value="store.bpm"
            :min="MIN_BPM"
            :max="MAX_BPM"
            step="1"
            class="w-[3ch] [appearance:textfield] border-b-2 border-transparent bg-transparent text-[clamp(3.5rem,11vw,8rem)] leading-[0.85] font-extralight tracking-[-0.05em] tabular-nums outline-none hover:border-neutral-200 focus-visible:border-neutral-900 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            @change="onBpmChange"
          />
          <span class="mt-4 block text-[11px] tracking-[0.35em] text-neutral-400 uppercase"
            >BPM — 點數字即可改速度</span
          >
        </label>

        <div class="flex items-end gap-8 pb-2">
          <button
            type="button"
            :disabled="store.isPlaying"
            class="flex items-center gap-3 border-b border-neutral-900 pb-2 text-[11px] tracking-[0.3em] text-neutral-900 uppercase transition-colors select-none hover:text-neutral-500 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-900 disabled:cursor-not-allowed disabled:border-neutral-200 disabled:text-neutral-300 motion-reduce:transition-none"
            @click="onPlay"
          >
            <span
              class="inline-block size-0 border-y-[5px] border-l-[9px] border-y-transparent border-l-current"
              aria-hidden="true"
            ></span>
            播放
          </button>
          <button
            type="button"
            :disabled="!store.isPlaying"
            class="flex items-center gap-3 border-b border-neutral-900 pb-2 text-[11px] tracking-[0.3em] text-neutral-900 uppercase transition-colors select-none hover:text-neutral-500 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-900 disabled:cursor-not-allowed disabled:border-neutral-200 disabled:text-neutral-300 motion-reduce:transition-none"
            @click="onStop"
          >
            <span class="inline-block size-2 bg-current" aria-hidden="true"></span>
            停止
          </button>
        </div>
      </header>

      <!--
        譜面:格子縮成音符點(用透明邊框把命中區維持在 36px,視覺上只剩 10px 的點),
        每 4 步之間畫一道小節線,播放頭是一枚暖色的光暈而不是外框。
      -->
      <div class="overflow-x-auto pb-2">
        <div
          class="flex w-max flex-col gap-6 [&_button]:size-9 [&_button]:rounded-full [&_button]:border-[13px] [&_button]:border-transparent [&_button]:bg-clip-content [&_button]:transition-colors [&_button]:focus-visible:outline-2 [&_button]:focus-visible:outline-offset-1 [&_button]:focus-visible:outline-neutral-900 [&_button]:motion-reduce:transition-none [&_button[aria-pressed=false]]:bg-neutral-300 [&_button[aria-pressed=false]]:hover:bg-neutral-500 [&_button[aria-pressed=true]]:bg-neutral-900 [&_button[aria-pressed=true]]:hover:bg-neutral-500 [&_li:nth-child(4n+1):not(:first-child)]:ml-5 [&_li:nth-child(4n+1):not(:first-child)]:border-l [&_li:nth-child(4n+1):not(:first-child)]:border-neutral-200 [&_li:nth-child(4n+1):not(:first-child)]:pl-5 [&_li[aria-current]]:rounded-full [&_li[aria-current]]:bg-amber-300/50 [&_li[aria-current]]:ring-0 [&_span]:w-20 [&_span]:text-right [&_span]:text-[11px] [&_span]:tracking-[0.3em] [&_span]:text-neutral-400 [&_span]:uppercase"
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
