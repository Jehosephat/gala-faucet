<template>
  <section class="card panel">
    <div class="tabs" role="tablist" aria-label="Actions">
      <button
        v-for="t in tabs"
        :id="`tab-${t.key}`"
        :key="t.key"
        class="tab"
        role="tab"
        type="button"
        :aria-selected="active === t.key"
        :aria-controls="`panel-${t.key}`"
        @click="active = t.key"
      >
        <Icon :name="t.icon" :size="15" />
        {{ t.label }}
      </button>
    </div>

    <div :id="`panel-${active}`" role="tabpanel" :aria-labelledby="`tab-${active}`" class="body">
      <TransferForm v-if="active === 'transfer'" />
      <BurnForm v-else-if="BURN_ENABLED" />
      <div v-else class="paused">
        <StatusNote kind="info">
          Burn-for-testnet-GALA is paused. Burning mainnet GALA right now wouldn't mint anything on testnet,
          so it's switched off to keep your tokens safe.
        </StatusNote>
        <p class="hint">
          Need testnet GALA in the meantime? Ask the GalaChain team, or check back here later.
        </p>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import Icon from './Icon.vue'
import TransferForm from './TransferForm.vue'
import BurnForm from './BurnForm.vue'
import StatusNote from './StatusNote.vue'
import { BURN_ENABLED } from '../config/network'

const tabs = [
  { key: 'transfer', label: 'Transfer', icon: 'send' },
  { key: 'faucet', label: 'Testnet faucet', icon: 'flame' }
] as const

const active = ref<(typeof tabs)[number]['key']>('transfer')
</script>

<style scoped>
.panel {
  padding: 8px 22px 22px;
}

.tabs {
  display: flex;
  gap: 4px;
  margin: 0 -14px 20px;
  padding: 4px;
  border-bottom: 1px solid var(--border);
}

.tab {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 10px 14px;
  border: none;
  border-radius: 8px 8px 0 0;
  background: none;
  color: var(--muted);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  position: relative;
}

.tab:hover {
  color: var(--text);
}

.tab[aria-selected='true'] {
  color: var(--text);
}

.tab[aria-selected='true']::after {
  content: '';
  position: absolute;
  left: 10px;
  right: 10px;
  bottom: -5px;
  height: 2px;
  border-radius: 2px;
  background: var(--accent);
}

.paused {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
</style>
