<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{
  label: string
  isOn: boolean
}>()

const isOnState = ref(props.isOn)

function changeDisabled() {
  isOnState.value = !isOnState.value
}
</script>

<template>
  <button
    type="button"
    class="flex size-12 items-center justify-center rounded-md border text-xs font-bold transition-colors select-none"
    :class="
      isOnState
        ? 'border-gray-300 bg-gray-100 text-gray-400 hover:bg-gray-200'
        : 'border-emerald-500 bg-emerald-400 text-white hover:bg-emerald-500'
    "
    @click="changeDisabled"
  ></button>
</template>
