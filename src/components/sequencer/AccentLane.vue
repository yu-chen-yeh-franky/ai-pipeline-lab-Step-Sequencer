<script setup lang="ts">
import { ref } from 'vue';

const props = withDefaults(
  defineProps<{
    // 每一步的初始重音強度(0 為無重音,最大為 maxLevel),陣列長度即為步數
    accents: number[];
    // 重音強度的最大等級
    maxLevel?: number;
  }>(),
  {
    maxLevel: 3,
  },
);

function clamp(value: number) {
  return Math.min(props.maxLevel, Math.max(0, Math.round(value)));
}

const accentsState = ref(props.accents.map(clamp));

// 各強度等級對應的色階(0 為無重音的灰色,越高越紅)
const levelClass: Record<number, string> = {
  0: 'bg-gray-100 border-gray-300 text-gray-400',
  1: 'bg-amber-200 border-amber-300 text-amber-800',
  2: 'bg-orange-400 border-orange-500 text-white',
  3: 'bg-red-500 border-red-600 text-white',
};

// 點擊循環切換強度:達最大後回到 0
function cycle(index: number) {
  const current = accentsState.value[index] ?? 0;
  accentsState.value[index] = current >= props.maxLevel ? 0 : current + 1;
}
</script>

<template>
  <div role="group" aria-label="重音編輯列" class="inline-flex items-end gap-1">
    <div
      v-for="(level, index) in accentsState"
      :key="index"
      class="flex flex-col items-center gap-1"
    >
      <!-- 單格重音:點擊循環切換強度,以色階與數值顯示目前等級 -->
      <button
        type="button"
        :aria-label="`第 ${index + 1} 步重音強度 ${level}`"
        class="flex size-9 items-center justify-center rounded-md border text-xs font-bold transition-colors select-none"
        :class="levelClass[level]"
        @click="cycle(index)"
      >
        <span aria-hidden="true">{{ level > 0 ? level : '' }}</span>
      </button>
    </div>
  </div>
</template>
