<script setup lang="ts">
import { computed, ref } from 'vue';

const props = withDefaults(
  defineProps<{
    // 各組樣式的名稱標籤(依序對應每個樣式槽)
    patterns?: string[];
    // 初始選取的樣式索引
    current?: number;
    // 各樣式槽初始是否已填入步進內容
    filled?: boolean[];
  }>(),
  {
    patterns: () => ['A', 'B', 'C', 'D'],
    current: 0,
    filled: () => [true, false, false, false],
  },
);

// 目前選取的樣式索引
const currentIndex = ref(props.current);
// 每個樣式槽是否已填入內容(以傳入值為基準,長度對齊 patterns)
const filledState = ref(
  props.patterns.map((_, i) => props.filled[i] ?? false),
);

// 目前選取的樣式是否已填入內容
const currentFilled = computed(() => filledState.value[currentIndex.value]);
// 是否還有空白樣式槽可供複製
const hasEmptySlot = computed(() => filledState.value.some((f) => !f));

// 選取指定樣式槽
function selectPattern(index: number) {
  currentIndex.value = index;
}

// 複製目前樣式到下一個空白槽,並選取該槽
function copyPattern() {
  if (!currentFilled.value || !hasEmptySlot.value) return;
  const total = filledState.value.length;
  for (let offset = 1; offset <= total; offset += 1) {
    const target = (currentIndex.value + offset) % total;
    if (!filledState.value[target]) {
      filledState.value[target] = true;
      currentIndex.value = target;
      return;
    }
  }
}

// 清除目前樣式的內容(標記為空白)
function clearPattern() {
  filledState.value[currentIndex.value] = false;
}
</script>

<template>
  <div
    role="group"
    aria-label="樣式切換器"
    class="inline-flex flex-col gap-3 rounded-lg border border-gray-300 bg-white p-3 shadow-sm"
  >
    <!-- 樣式槽:點選以切換目前樣式,aria-pressed 標示選取狀態 -->
    <div class="flex items-center gap-2">
      <button
        v-for="(label, index) in patterns"
        :key="index"
        type="button"
        :aria-label="`樣式 ${label}(${filledState[index] ? '已填入' : '空白'})`"
        :aria-pressed="currentIndex === index"
        class="flex size-10 flex-col items-center justify-center rounded-md border text-sm font-bold transition-colors select-none"
        :class="
          currentIndex === index
            ? 'border-indigo-500 bg-indigo-500 text-white hover:bg-indigo-600'
            : filledState[index]
              ? 'border-indigo-300 bg-indigo-50 text-indigo-600 hover:bg-indigo-100'
              : 'border-gray-300 bg-gray-100 text-gray-400 hover:bg-gray-200'
        "
        @click="selectPattern(index)"
      >
        <span>{{ label }}</span>
        <!-- 已填入內容的樣式以小圓點標示 -->
        <span
          class="mt-0.5 size-1.5 rounded-full"
          :class="
            filledState[index]
              ? currentIndex === index
                ? 'bg-white'
                : 'bg-indigo-400'
              : 'bg-transparent'
          "
          aria-hidden="true"
        ></span>
      </button>
    </div>

    <!-- 操作按鈕:複製與清除目前樣式 -->
    <div class="flex items-center gap-2">
      <button
        type="button"
        aria-label="複製目前樣式"
        :disabled="!currentFilled || !hasEmptySlot"
        class="flex-1 rounded-md border border-gray-300 bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-600 transition-colors select-none hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
        @click="copyPattern"
      >
        複製
      </button>
      <button
        type="button"
        aria-label="清除目前樣式"
        :disabled="!currentFilled"
        class="flex-1 rounded-md border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 transition-colors select-none hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40"
        @click="clearPattern"
      >
        清除
      </button>
    </div>
  </div>
</template>
