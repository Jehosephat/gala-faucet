<template>
  <button class="icon-btn" type="button" :title="copied ? 'Copied!' : label" :aria-label="label" @click="copy">
    <Icon :name="copied ? 'check' : 'copy'" :size="14" />
  </button>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import Icon from './Icon.vue'

const props = withDefaults(defineProps<{ value: string; label?: string }>(), { label: 'Copy' })
const copied = ref(false)

async function copy() {
  try {
    await navigator.clipboard.writeText(props.value)
    copied.value = true
    setTimeout(() => (copied.value = false), 1500)
  } catch {
    // Clipboard can be unavailable (e.g. insecure context); nothing useful to do.
  }
}
</script>
