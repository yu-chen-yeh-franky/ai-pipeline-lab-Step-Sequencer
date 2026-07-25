<script setup lang="ts">
import { ref } from 'vue';

// 片段狀態
type ClipState = 'empty' | 'stopped' | 'queued' | 'playing';

interface ClipCell {
  // 片段名稱(空格可省略)
  label?: string;
  // 片段狀態
  state: ClipState;
}

const props = defineProps<{
  // 以列為單位的片段格資料,每列長度即為欄數
  clips: ClipCell[][];
}>();

// 以內部狀態複製一份,供互動切換
const grid = ref<ClipCell[][]>(
  props.clips.map((row) => row.map((cell) => ({ ...cell }))),
);

// 各狀態的顯示文字
const stateText: Record<ClipState, string> = {
  empty: '空',
  stopped: '停止',
  queued: '佇列',
  playing: '播放中',
};

// 各狀態的樣式
const stateClass: Record<ClipState, string> = {
  empty: 'border-dashed border-gray-300 bg-gray-50 text-gray-300',
  stopped: 'border-gray-400 bg-gray-100 text-gray-600 hover:bg-gray-200',
  queued: 'border-amber-500 bg-amber-300 text-amber-900 animate-pulse',
  playing: 'border-emerald-500 bg-emerald-400 text-white',
};

// 各狀態顯示的圖示
const stateIcon: Record<ClipState, string> = {
  empty: '',
  stopped: '▶',
  queued: '⋯',
  playing: '■',
};

// 點擊片段:播放中則停止,其餘(停止/佇列)則觸發播放;空格不動作
function onClip(row: number, col: number) {
  const cell = grid.value[row]?.[col];
  if (!cell || cell.state === 'empty') return;
  cell.state = cell.state === 'playing' ? 'stopped' : 'playing';
}
</script>

<template>
  <div
    role="group"
    aria-label="片段啟動格"
    class="inline-flex flex-col gap-1 rounded-lg border border-gray-300 bg-white p-2 shadow-sm"
  >
    <div v-for="(row, r) in grid" :key="r" class="flex gap-1">
      <button
        v-for="(cell, c) in row"
        :key="c"
        type="button"
        :disabled="cell.state === 'empty'"
        :aria-label="`${cell.label ?? `片段 ${r + 1}-${c + 1}`} ${stateText[cell.state]}`"
        class="flex size-14 flex-col items-center justify-center gap-0.5 rounded-md border text-[10px] font-semibold transition-colors select-none disabled:cursor-not-allowed"
        :class="stateClass[cell.state]"
        @click="onClip(r, c)"
      >
        <span aria-hidden="true" class="text-sm">{{ stateIcon[cell.state] }}</span>
        <span v-if="cell.label" class="w-full truncate px-1 text-center">{{
          cell.label
        }}</span>
      </button>
    </div>
  </div>
</template>
