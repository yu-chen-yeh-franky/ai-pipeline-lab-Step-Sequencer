<script setup lang="ts">
import { computed, ref } from 'vue';

// 量化格點選項的識別值
type QuantizeValue =
  | '1/4'
  | '1/8'
  | '1/16'
  | '1/32'
  | '1/4T'
  | '1/8T'
  | '1/16T';

const props = withDefaults(
  defineProps<{
    // 初始選中的量化格點
    value?: QuantizeValue;
  }>(),
  {
    value: '1/16',
  },
);

// 直線格點與三連音格點分兩組呈現
const STRAIGHT: QuantizeValue[] = ['1/4', '1/8', '1/16', '1/32'];
const TRIPLET: QuantizeValue[] = ['1/4T', '1/8T', '1/16T'];

const selected = ref<QuantizeValue>(props.value);

// 顯示用說明文字:三連音以「三連音」標示
const description = computed(() => {
  const base = selected.value.replace('T', '');
  return selected.value.endsWith('T') ? `${base} 三連音` : `${base} 音符`;
});
</script>

<template>
  <div
    role="radiogroup"
    aria-label="量化格點"
    class="inline-flex flex-col gap-3 rounded-lg border border-gray-300 bg-white px-4 py-3 shadow-sm"
  >
    <!-- 直線格點 -->
    <div class="flex flex-col gap-1.5">
      <span
        class="text-[10px] font-semibold tracking-widest text-gray-400 uppercase select-none"
        >直線格點</span
      >
      <div class="flex gap-1.5">
        <label
          v-for="option in STRAIGHT"
          :key="option"
          class="cursor-pointer rounded border px-2.5 py-1 text-xs font-semibold tabular-nums transition-colors select-none"
          :class="
            selected === option
              ? 'border-emerald-500 bg-emerald-400 text-white'
              : 'border-gray-300 bg-gray-100 text-gray-600 hover:bg-gray-200'
          "
        >
          <!-- 原生 radio 提供無障礙語意與方向鍵切換,視覺上隱藏 -->
          <input
            v-model="selected"
            type="radio"
            name="quantize-grid"
            :value="option"
            class="sr-only"
          />
          {{ option }}
        </label>
      </div>
    </div>

    <!-- 三連音格點 -->
    <div class="flex flex-col gap-1.5">
      <span
        class="text-[10px] font-semibold tracking-widest text-gray-400 uppercase select-none"
        >三連音</span
      >
      <div class="flex gap-1.5">
        <label
          v-for="option in TRIPLET"
          :key="option"
          class="cursor-pointer rounded border px-2.5 py-1 text-xs font-semibold tabular-nums transition-colors select-none"
          :class="
            selected === option
              ? 'border-purple-500 bg-purple-400 text-white'
              : 'border-gray-300 bg-gray-100 text-gray-600 hover:bg-gray-200'
          "
        >
          <input
            v-model="selected"
            type="radio"
            name="quantize-grid"
            :value="option"
            class="sr-only"
          />
          {{ option }}
        </label>
      </div>
    </div>

    <!-- 目前選取的格點說明 -->
    <output aria-live="polite" class="text-sm font-bold text-gray-800 select-none"
      >{{ description }}</output
    >
  </div>
</template>
