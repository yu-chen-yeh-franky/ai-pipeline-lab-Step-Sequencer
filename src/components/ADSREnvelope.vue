<script setup lang="ts">
import { computed, ref } from 'vue';

const props = withDefaults(
  defineProps<{
    // 起音時間比例(Attack,0–100)
    attack?: number;
    // 衰減時間比例(Decay,0–100)
    decay?: number;
    // 延持電平(Sustain,0–100)
    sustain?: number;
    // 釋放時間比例(Release,0–100)
    release?: number;
    // 每次鍵盤/拖曳調整的間隔
    step?: number;
  }>(),
  {
    attack: 20,
    decay: 30,
    sustain: 60,
    release: 40,
    step: 2,
  },
);

// 繪圖區常數
const PAD = 12;
const PLOT_H = 100;
const SEG_MAX = 60; // 每個時間段的最大寬度
const HOLD = 32; // 延持段的固定寬度
const TOP = PAD;
const BOT = PAD + PLOT_H;

function clamp(value: number) {
  return Math.min(100, Math.max(0, Math.round(value)));
}

// ADSR 參數識別
type Param = 'attack' | 'decay' | 'sustain' | 'release';

const values = ref<Record<Param, number>>({
  attack: clamp(props.attack),
  decay: clamp(props.decay),
  sustain: clamp(props.sustain),
  release: clamp(props.release),
});

const labels: Record<Param, string> = {
  attack: '起音',
  decay: '衰減',
  sustain: '延持',
  release: '釋放',
};

// 依目前參數計算包絡的節點座標
const geometry = computed(() => {
  const ax = (values.value.attack / 100) * SEG_MAX;
  const dx = (values.value.decay / 100) * SEG_MAX;
  const rx = (values.value.release / 100) * SEG_MAX;
  const susY = BOT - (values.value.sustain / 100) * PLOT_H;

  const p0 = { x: PAD, y: BOT };
  const p1 = { x: PAD + ax, y: TOP };
  const p2 = { x: p1.x + dx, y: susY };
  const p3 = { x: p2.x + HOLD, y: susY };
  const p4 = { x: p3.x + rx, y: BOT };
  return { p0, p1, p2, p3, p4 };
});

const polyline = computed(() => {
  const { p0, p1, p2, p3, p4 } = geometry.value;
  return [p0, p1, p2, p3, p4].map((p) => `${p.x},${p.y}`).join(' ');
});

// 各節點在 SVG 上的位置與所調整的參數
const nodes = computed(() => {
  const { p1, p2, p3, p4 } = geometry.value;
  return [
    { param: 'attack' as Param, x: p1.x, y: p1.y },
    { param: 'decay' as Param, x: p2.x, y: p2.y },
    // 延持節點置於延持段中點,以上下調整電平
    { param: 'sustain' as Param, x: (p2.x + p3.x) / 2, y: p2.y },
    { param: 'release' as Param, x: p4.x, y: p4.y },
  ];
});

// 水平參數用左右鍵、延持用上下鍵
function onKeydown(event: KeyboardEvent, param: Param) {
  const isVertical = param === 'sustain';
  let delta = 0;
  if (event.key === 'Home') {
    values.value[param] = 0;
    event.preventDefault();
    return;
  } else if (event.key === 'End') {
    values.value[param] = 100;
    event.preventDefault();
    return;
  } else if (event.key === 'ArrowRight' || (isVertical && event.key === 'ArrowUp')) {
    delta = props.step;
  } else if (
    event.key === 'ArrowLeft' ||
    (isVertical && event.key === 'ArrowDown')
  ) {
    delta = -props.step;
  } else {
    return;
  }
  values.value[param] = clamp(values.value[param] + delta);
  event.preventDefault();
}

// 拖曳調整:時間參數依水平位移、延持依垂直位移
const draggingParam = ref<Param | null>(null);
const dragStart = ref({ x: 0, y: 0, value: 0 });

function onPointerDown(event: PointerEvent, param: Param) {
  draggingParam.value = param;
  dragStart.value = { x: event.clientX, y: event.clientY, value: values.value[param] };
  (event.currentTarget as Element).setPointerCapture(event.pointerId);
}

function onPointerMove(event: PointerEvent, param: Param) {
  if (draggingParam.value !== param) return;
  const isVertical = param === 'sustain';
  // 每 1.5px 調整一個 step;延持往上為增加
  const deltaPx = isVertical
    ? dragStart.value.y - event.clientY
    : event.clientX - dragStart.value.x;
  const deltaSteps = Math.round(deltaPx / 1.5);
  values.value[param] = clamp(dragStart.value.value + deltaSteps * props.step);
}

function onPointerUp() {
  draggingParam.value = null;
}
</script>

<template>
  <div
    class="inline-flex flex-col gap-2 rounded-lg border border-gray-300 bg-white px-4 py-3 shadow-sm"
  >
    <svg
      :viewBox="`0 0 260 ${BOT + PAD}`"
      class="w-64 touch-none select-none"
      role="group"
      aria-label="ADSR 包絡編輯器"
    >
      <!-- 基準線 -->
      <line
        :x1="PAD"
        :y1="BOT"
        x2="248"
        :y2="BOT"
        class="stroke-gray-200"
        stroke-width="1"
      />
      <!-- 包絡曲線 -->
      <polyline
        :points="polyline"
        class="fill-none stroke-violet-500"
        stroke-width="2"
        stroke-linejoin="round"
      />
      <!-- 可拖曳/鍵盤調整的節點 -->
      <circle
        v-for="node in nodes"
        :key="node.param"
        role="slider"
        tabindex="0"
        :aria-label="labels[node.param]"
        :aria-valuemin="0"
        :aria-valuemax="100"
        :aria-valuenow="values[node.param]"
        :aria-valuetext="`${labels[node.param]} ${values[node.param]}%`"
        :cx="node.x"
        :cy="node.y"
        r="6"
        class="cursor-pointer fill-white stroke-violet-500 outline-none focus-visible:fill-violet-200"
        stroke-width="2"
        @keydown="onKeydown($event, node.param)"
        @pointerdown="onPointerDown($event, node.param)"
        @pointermove="onPointerMove($event, node.param)"
        @pointerup="onPointerUp"
      />
    </svg>

    <!-- 各參數即時數值 -->
    <dl
      class="grid grid-cols-4 gap-2 text-center"
      aria-hidden="true"
    >
      <div v-for="(label, param) in labels" :key="param" class="flex flex-col">
        <dt
          class="text-[10px] font-semibold tracking-widest text-gray-400 uppercase select-none"
          >{{ label }}</dt
        >
        <dd class="text-sm font-bold text-gray-800 tabular-nums">
          {{ values[param] }}
        </dd>
      </div>
    </dl>
  </div>
</template>
