<template>
  <div class="chip">
    <span class="status" aria-hidden="true" />
    <span class="mono addr" :title="address">{{ shortenAddress(address, 8, 4) }}</span>
    <CopyButton :value="address" label="Copy GalaChain address" />
    <button class="icon-btn" type="button" title="Disconnect" aria-label="Disconnect wallet" @click="disconnect">
      <Icon name="logout" :size="14" />
    </button>
  </div>
</template>

<script setup lang="ts">
import Icon from './Icon.vue'
import CopyButton from './CopyButton.vue'
import { useWallet } from '../composables/useWallet'
import { shortenAddress } from '../lib/format'

const { address, disconnect } = useWallet()
</script>

<style scoped>
.chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 4px 4px 12px;
  border: 1px solid var(--border-strong);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.03);
  font-size: 13px;
}

.status {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--success);
  margin-right: 4px;
}

.addr {
  margin-right: 2px;
}
</style>
