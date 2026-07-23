<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{
  label: string
  isOn: boolean
}>()

const isOnState = ref(props.isOn)

function changeIsOnState() {
  isOnState.value = !isOnState.value
}
</script>

<template>
  <button
    type="button"
    :aria-label="label"
    :aria-pressed="isOnState"
    class="flex size-12 items-center justify-center rounded-md border text-xs font-bold transition-colors select-none"
    :class="
      isOnState
        ? 'border-emerald-500 bg-emerald-400 text-white hover:bg-emerald-500'
        : 'border-gray-300 bg-gray-100 text-gray-400 hover:bg-gray-200'
    "
    @click="changeIsOnState"
  ></button>
</template>
