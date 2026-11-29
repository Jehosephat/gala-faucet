<template>
  <div class="field">
    <label class="field-label" :for="id">
      <span>{{ label }}</span>
      <span v-if="available !== null">Available: {{ formatGala(available) }}</span>
    </label>
    <div class="wrap">
      <input
        :id="id"
        class="input"
        :class="{ invalid }"
        type="text"
        inputmode="decimal"
        autocomplete="off"
        placeholder="0.00"
        :value="modelValue"
        :disabled="disabled"
        @input="onInput"
      />
      <div class="suffix">
        <button v-if="max !== null" type="button" class="max" :disabled="disabled || max.lte(0)" @click="setMax">
          Max
        </button>
        <span class="unit">GALA</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { BigNumber, formatGala, sanitizeAmount } from '../lib/format'

const props = withDefaults(
  defineProps<{
    id: string
    label: string
    modelValue: string
    available?: BigNumber | null
    max?: BigNumber | null
    invalid?: boolean
    disabled?: boolean
  }>(),
  { available: null, max: null, invalid: false, disabled: false }
)

const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

function onInput(e: Event) {
  const el = e.target as HTMLInputElement
  const clean = sanitizeAmount(el.value)
  if (clean !== el.value) el.value = clean
  emit('update:modelValue', clean)
}

function setMax() {
  if (props.max) emit('update:modelValue', props.max.decimalPlaces(8, BigNumber.ROUND_DOWN).toFixed())
}
</script>

<style scoped>
.wrap {
  position: relative;
}

.wrap .input {
  padding-right: 112px;
  font-size: 18px;
  font-variant-numeric: tabular-nums;
}

.suffix {
  position: absolute;
  inset: 0 10px 0 auto;
  display: flex;
  align-items: center;
  gap: 8px;
}

.unit {
  font-size: 13px;
  font-weight: 600;
  color: var(--muted);
}

.max {
  border: 1px solid rgba(77, 124, 255, 0.4);
  background: var(--accent-soft);
  color: var(--accent-hover);
  border-radius: 6px;
  padding: 2px 8px;
  font: inherit;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

.max:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
</style>
