<script setup lang="ts">
defineProps<{
  // 這一格目前是否開啟(由父層控制)
  isOn: boolean;
}>();

const emit = defineEmits<{
  // 使用者點擊時上拋,由父層決定要不要改變狀態
  toggle: [];
}>();
</script>

<template>
  <button
    type="button"
    :aria-pressed="isOn"
    class="flex size-12 items-center justify-center rounded-md border text-xs font-bold transition-colors select-none"
    :class="
      isOn
        ? 'border-emerald-500 bg-emerald-400 text-white hover:bg-emerald-500'
        : 'border-gray-300 bg-gray-100 text-gray-400 hover:bg-gray-200'
    "
    @click="emit('toggle')"
  ></button>
</template>
