<script setup lang="ts">
import { computed, ref } from 'vue';

// 十二平均律音名(以升記號表示)
const NOTE_NAMES = [
  'C',
  'C#',
  'D',
  'D#',
  'E',
  'F',
  'F#',
  'G',
  'G#',
  'A',
  'A#',
  'B',
] as const;

type NoteName = (typeof NOTE_NAMES)[number];
type ScaleKey = 'major' | 'minor' | 'majorPentatonic' | 'minorPentatonic' | 'dorian';

// 各音階自根音起算的半音間隔與顯示名稱
const SCALES: Record<ScaleKey, { label: string; intervals: number[] }> = {
  major: { label: '大調', intervals: [0, 2, 4, 5, 7, 9, 11] },
  minor: { label: '小調', intervals: [0, 2, 3, 5, 7, 8, 10] },
  majorPentatonic: { label: '五聲大調', intervals: [0, 2, 4, 7, 9] },
  minorPentatonic: { label: '五聲小調', intervals: [0, 3, 5, 7, 10] },
  dorian: { label: '多利安', intervals: [0, 2, 3, 5, 7, 9, 10] },
};

const props = withDefaults(
  defineProps<{
    // 初始根音
    root?: NoteName;
    // 初始音階類型
    scale?: ScaleKey;
  }>(),
  {
    root: 'C',
    scale: 'major',
  },
);

const rootState = ref<NoteName>(props.root);
const scaleState = ref<ScaleKey>(props.scale);

const scaleKeys = Object.keys(SCALES) as ScaleKey[];

// 依根音與音階計算音高集合
const scaleNotes = computed(() => {
  const rootIndex = NOTE_NAMES.indexOf(rootState.value);
  return SCALES[scaleState.value].intervals.map(
    (interval) => NOTE_NAMES[(rootIndex + interval) % 12],
  );
});

// 目前調性完整名稱,例如「C 大調」
const keyName = computed(
  () => `${rootState.value} ${SCALES[scaleState.value].label}`,
);
</script>

<template>
  <div
    role="group"
    aria-label="調性與音階選擇器"
    class="inline-flex flex-col gap-3 rounded-lg border border-gray-300 bg-white px-4 py-3 shadow-sm"
  >
    <!-- 根音選擇 -->
    <label class="flex items-center gap-2">
      <span
        class="text-[10px] font-semibold tracking-widest text-gray-400 uppercase select-none"
        >根音</span
      >
      <select
        v-model="rootState"
        aria-label="根音"
        class="rounded border border-gray-300 bg-gray-50 px-2 py-1 text-sm font-semibold text-gray-800"
      >
        <option v-for="note in NOTE_NAMES" :key="note" :value="note">
          {{ note }}
        </option>
      </select>
    </label>

    <!-- 音階類型選擇 -->
    <div
      role="radiogroup"
      aria-label="音階類型"
      class="flex flex-wrap gap-1.5"
    >
      <label
        v-for="key in scaleKeys"
        :key="key"
        class="cursor-pointer rounded border px-2 py-1 text-xs font-semibold transition-colors select-none"
        :class="
          scaleState === key
            ? 'border-emerald-500 bg-emerald-400 text-white'
            : 'border-gray-300 bg-gray-100 text-gray-600 hover:bg-gray-200'
        "
      >
        <input
          v-model="scaleState"
          type="radio"
          name="scale-type"
          :value="key"
          class="sr-only"
        />
        {{ SCALES[key].label }}
      </label>
    </div>

    <!-- 目前調性與音高集合 -->
    <output class="flex flex-col gap-0.5 select-none">
      <span class="text-sm font-bold text-gray-800">{{ keyName }}</span>
      <span class="text-xs text-gray-500 tabular-nums">{{
        scaleNotes.join(' · ')
      }}</span>
    </output>
  </div>
</template>
