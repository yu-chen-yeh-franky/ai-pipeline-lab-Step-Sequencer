<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{
  label: string
  disabled: boolean
}>()

const isDisabled = ref(props.disabled)

function changeDisabled() {
  isDisabled.value = !isDisabled.value
}
</script>

<template>
  <h1 class="text-3xl font-bold text-brand underline">Hello Tailwind</h1>
  <p>label:</p>
  <p>{{ label }}</p>

  <p>boolean:</p>
  <p>{{ isDisabled }}</p>

  <button @click="changeDisabled">切換</button>
</template>
