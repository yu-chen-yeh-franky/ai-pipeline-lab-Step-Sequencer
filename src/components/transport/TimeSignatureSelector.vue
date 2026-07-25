<script setup lang="ts">
import { computed, ref } from 'vue';

const props = withDefaults(
  defineProps<{
    // 初始分子(每小節拍數)
    numerator?: number;
    // 初始分母(以幾分音符為一拍,須為 2 的次方)
    denominator?: number;
  }>(),
  {
    numerator: 4,
    denominator: 4,
  },
);

// 分子可用範圍 1-16;分母限定為 2 的次方
const NUMERATOR_MIN = 1;
const NUMERATOR_MAX = 16;
const DENOMINATORS = [1, 2, 4, 8, 16] as const;

// 常見拍號快捷選項
const PRESETS = [
  { numerator: 4, denominator: 4 },
  { numerator: 3, denominator: 4 },
  { numerator: 2, denominator: 4 },
  { numerator: 6, denominator: 8 },
  { numerator: 5, denominator: 4 },
  { numerator: 7, denominator: 8 },
] as const;

const numeratorState = ref(
  Math.min(NUMERATOR_MAX, Math.max(NUMERATOR_MIN, Math.round(props.numerator))),
);
const denominatorState = ref(
  DENOMINATORS.includes(props.denominator as (typeof DENOMINATORS)[number])
    ? props.denominator
    : 4,
);

// 目前分母在可用值中的索引,方便以 +/- 切換到相鄰的 2 次方
const denominatorIndex = computed(() =>
  DENOMINATORS.indexOf(denominatorState.value as (typeof DENOMINATORS)[number]),
);

function incrementNumerator() {
  if (numeratorState.value < NUMERATOR_MAX) numeratorState.value += 1;
}

function decrementNumerator() {
  if (numeratorState.value > NUMERATOR_MIN) numeratorState.value -= 1;
}

// 分母加倍(往較短音符),夾限在可用範圍
function incrementDenominator() {
  const next = DENOMINATORS[denominatorIndex.value + 1];
  if (next !== undefined) denominatorState.value = next;
}

// 分母減半(往較長音符),夾限在可用範圍
function decrementDenominator() {
  const prev = DENOMINATORS[denominatorIndex.value - 1];
  if (prev !== undefined) denominatorState.value = prev;
}

function applyPreset(preset: { numerator: number; denominator: number }) {
  numeratorState.value = preset.numerator;
  denominatorState.value = preset.denominator;
}

// 判斷某個快捷選項是否為目前選中的拍號
function isActivePreset(preset: { numerator: number; denominator: number }) {
  return (
    preset.numerator === numeratorState.value &&
    preset.denominator === denominatorState.value
  );
}
</script>

<template>
  <div
    role="group"
    aria-label="拍號選擇器"
    class="inline-flex flex-col gap-3 rounded-lg border border-gray-300 bg-white px-4 py-3 shadow-sm"
  >
    <!-- 分子/分母調整區 -->
    <div class="flex items-center justify-center gap-3">
      <!-- 分子 -->
      <div class="flex flex-col items-center gap-1">
        <button
          type="button"
          aria-label="增加分子"
          :disabled="numeratorState >= NUMERATOR_MAX"
          class="flex size-6 items-center justify-center rounded border border-gray-300 bg-gray-100 text-sm text-gray-600 transition-colors select-none hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
          @click="incrementNumerator"
        >
          <span aria-hidden="true">▲</span>
        </button>
        <output
          aria-label="分子"
          class="w-8 text-center text-2xl font-bold text-gray-800 tabular-nums"
          >{{ numeratorState }}</output
        >
        <button
          type="button"
          aria-label="減少分子"
          :disabled="numeratorState <= NUMERATOR_MIN"
          class="flex size-6 items-center justify-center rounded border border-gray-300 bg-gray-100 text-sm text-gray-600 transition-colors select-none hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
          @click="decrementNumerator"
        >
          <span aria-hidden="true">▼</span>
        </button>
      </div>

      <span class="text-2xl font-light text-gray-400 select-none" aria-hidden="true"
        >/</span
      >

      <!-- 分母 -->
      <div class="flex flex-col items-center gap-1">
        <button
          type="button"
          aria-label="增加分母"
          :disabled="denominatorIndex >= DENOMINATORS.length - 1"
          class="flex size-6 items-center justify-center rounded border border-gray-300 bg-gray-100 text-sm text-gray-600 transition-colors select-none hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
          @click="incrementDenominator"
        >
          <span aria-hidden="true">▲</span>
        </button>
        <output
          aria-label="分母"
          class="w-8 text-center text-2xl font-bold text-gray-800 tabular-nums"
          >{{ denominatorState }}</output
        >
        <button
          type="button"
          aria-label="減少分母"
          :disabled="denominatorIndex <= 0"
          class="flex size-6 items-center justify-center rounded border border-gray-300 bg-gray-100 text-sm text-gray-600 transition-colors select-none hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
          @click="decrementDenominator"
        >
          <span aria-hidden="true">▼</span>
        </button>
      </div>
    </div>

    <!-- 常見拍號快捷選項 -->
    <div class="flex flex-wrap justify-center gap-1.5">
      <button
        v-for="preset in PRESETS"
        :key="`${preset.numerator}/${preset.denominator}`"
        type="button"
        :aria-label="`${preset.numerator}/${preset.denominator} 拍`"
        :aria-pressed="isActivePreset(preset)"
        class="rounded border px-2 py-1 text-xs font-semibold tabular-nums transition-colors select-none"
        :class="
          isActivePreset(preset)
            ? 'border-emerald-500 bg-emerald-400 text-white hover:bg-emerald-500'
            : 'border-gray-300 bg-gray-100 text-gray-600 hover:bg-gray-200'
        "
        @click="applyPreset(preset)"
      >
        {{ preset.numerator }}/{{ preset.denominator }}
      </button>
    </div>
  </div>
</template>
