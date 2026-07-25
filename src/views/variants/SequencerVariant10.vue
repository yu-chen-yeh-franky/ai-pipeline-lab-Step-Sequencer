<script setup lang="ts">
// 變體 10:Y2K 復古視窗 —— 版面骨架是一個 90 年代作業系統的應用程式視窗:
// 藍色標題列、灰色機殼、外亮內暗的 3D 立體邊框、底部狀態列。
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
  <div class="min-h-full bg-[#008080] p-4 sm:p-10">
    <!-- 視窗:外框上/左亮、下/右暗,做出凸起的塑膠感 -->
    <div
      class="mx-auto max-w-4xl border-2 border-t-white border-r-[#3f3f3f] border-b-[#3f3f3f] border-l-white bg-[#c0c0c0] p-1 shadow-[4px_4px_0_0_rgba(0,0,0,0.35)]"
    >
      <!-- 標題列 -->
      <div
        class="flex items-center justify-between bg-gradient-to-r from-[#000080] to-[#1084d0] px-2 py-1"
      >
        <h1 class="text-[13px] font-bold text-white">Step Sequencer</h1>
        <span class="text-[11px] text-white/80">{{ store.isPlaying ? '播放中' : '就緒' }}</span>
      </div>

      <!-- 選單列:純裝飾的視覺元素,標示為非互動 -->
      <div class="flex gap-4 px-2 py-1 text-[12px] text-[#3f3f3f]" aria-hidden="true">
        <span>檔案</span><span>編輯</span><span>檢視</span><span>說明</span>
      </div>

      <div class="flex flex-col gap-3 p-3">
        <!-- 控制群組:用 fieldset + legend 做出 90 年代的凹陷分組框 -->
        <fieldset
          class="border-2 border-t-[#808080] border-r-white border-b-white border-l-[#808080] px-3 pt-1 pb-3"
        >
          <legend class="px-1 text-[12px] font-bold text-[#000080]">傳輸</legend>
          <div class="flex flex-wrap items-center gap-3">
            <button
              type="button"
              :disabled="store.isPlaying"
              class="min-w-24 border-2 border-t-white border-r-[#3f3f3f] border-b-[#3f3f3f] border-l-white bg-[#c0c0c0] px-4 py-1.5 text-[13px] text-black transition-none select-none hover:bg-[#d4d4d4] focus-visible:outline-1 focus-visible:outline-offset-[-4px] focus-visible:outline-dotted focus-visible:outline-black active:border-t-[#3f3f3f] active:border-r-white active:border-b-white active:border-l-[#3f3f3f] disabled:cursor-not-allowed disabled:text-[#808080] disabled:[text-shadow:1px_1px_0_#fff]"
              @click="onPlay"
            >
              ▶ 播放
            </button>
            <button
              type="button"
              :disabled="!store.isPlaying"
              class="min-w-24 border-2 border-t-white border-r-[#3f3f3f] border-b-[#3f3f3f] border-l-white bg-[#c0c0c0] px-4 py-1.5 text-[13px] text-black transition-none select-none hover:bg-[#d4d4d4] focus-visible:outline-1 focus-visible:outline-offset-[-4px] focus-visible:outline-dotted focus-visible:outline-black active:border-t-[#3f3f3f] active:border-r-white active:border-b-white active:border-l-[#3f3f3f] disabled:cursor-not-allowed disabled:text-[#808080] disabled:[text-shadow:1px_1px_0_#fff]"
              @click="onStop"
            >
              ■ 停止
            </button>

            <label class="ml-auto flex items-center gap-2 text-[13px] text-black">
              速度(BPM)
              <input
                type="number"
                :value="store.bpm"
                :min="MIN_BPM"
                :max="MAX_BPM"
                step="1"
                class="w-20 border-2 border-t-[#808080] border-r-white border-b-white border-l-[#808080] bg-white px-2 py-1 text-[13px] text-black tabular-nums outline-none focus-visible:bg-[#e8f0ff]"
                @change="onBpmChange"
              />
            </label>
          </div>
        </fieldset>

        <!-- 編輯區:凹陷的白色工作區,格子是小顆的立體按鍵 -->
        <fieldset
          class="border-2 border-t-[#808080] border-r-white border-b-white border-l-[#808080] px-3 pt-1 pb-3"
        >
          <legend class="px-1 text-[12px] font-bold text-[#000080]">Pattern</legend>
          <div
            class="overflow-x-auto border-2 border-t-[#808080] border-r-white border-b-white border-l-[#808080] bg-white p-3"
          >
            <div
              class="flex w-max flex-col gap-2 [&_button]:size-8 [&_button]:rounded-none [&_button]:border-2 [&_button]:border-t-white [&_button]:border-r-[#3f3f3f] [&_button]:border-b-[#3f3f3f] [&_button]:border-l-white [&_button]:transition-none [&_button]:focus-visible:outline-1 [&_button]:focus-visible:outline-offset-[-4px] [&_button]:focus-visible:outline-dotted [&_button]:focus-visible:outline-black [&_button[aria-pressed=false]]:bg-[#c0c0c0] [&_button[aria-pressed=false]]:hover:bg-[#d4d4d4] [&_button[aria-pressed=true]]:border-t-[#3f3f3f] [&_button[aria-pressed=true]]:border-r-white [&_button[aria-pressed=true]]:border-b-white [&_button[aria-pressed=true]]:border-l-[#3f3f3f] [&_button[aria-pressed=true]]:bg-[#000080] [&_li:nth-child(4n+1):not(:first-child)]:ml-2 [&_li[aria-current]]:bg-[#ffff00] [&_li[aria-current]]:ring-0 [&_span]:w-16 [&_span]:text-[12px] [&_span]:font-normal [&_span]:text-black"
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
        </fieldset>

        <!-- 狀態列:兩格凹陷的資訊區 -->
        <div class="flex gap-1 text-[12px] text-black">
          <span
            class="flex-1 border border-t-[#808080] border-r-white border-b-white border-l-[#808080] px-2 py-0.5"
            >{{ store.isPlaying ? '正在播放 pattern' : '已停止' }}</span
          >
          <span
            class="w-32 border border-t-[#808080] border-r-white border-b-white border-l-[#808080] px-2 py-0.5 tabular-nums"
            >{{ store.bpm }} BPM</span
          >
        </div>
      </div>
    </div>
  </div>
</template>
