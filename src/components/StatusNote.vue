<template>
  <div class="note" :class="kind" role="status">
    <Icon :name="kind === 'success' ? 'check' : 'info'" :size="16" class="note-icon" />
    <div class="note-body">
      <p><slot /></p>
      <p v-if="transactionId" class="tx">
        <span class="mono">Tx {{ shortenAddress(transactionId, 10, 8) }}</span>
        <CopyButton :value="transactionId" label="Copy transaction ID" />
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import Icon from './Icon.vue'
import CopyButton from './CopyButton.vue'
import { shortenAddress } from '../lib/format'

defineProps<{ kind: 'success' | 'error' | 'info'; transactionId?: string }>()
</script>

<style scoped>
.note {
  display: flex;
  gap: 10px;
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  font-size: 14px;
  border: 1px solid transparent;
}

.note-icon {
  flex: none;
  margin-top: 2px;
}

.note-body {
  min-width: 0;
  overflow-wrap: anywhere;
}

.success {
  background: var(--success-soft);
  border-color: rgba(60, 207, 145, 0.3);
  color: var(--success);
}

.error {
  background: var(--danger-soft);
  border-color: rgba(255, 107, 107, 0.3);
  color: var(--danger);
}

.info {
  background: var(--accent-soft);
  border-color: rgba(77, 124, 255, 0.3);
  color: #b9cbff;
}

.note p {
  color: var(--text);
}

.tx {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 4px;
  font-size: 12px;
  color: var(--muted) !important;
}
</style>
