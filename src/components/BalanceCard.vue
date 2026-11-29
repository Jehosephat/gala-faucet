<template>
  <section class="card balance" :class="network" :aria-busy="state.loading">
    <header class="head">
      <span class="net"><span class="dot" />{{ NETWORK_LABELS[network] }}</span>
      <button
        class="icon-btn"
        type="button"
        :disabled="state.loading"
        :aria-label="`Refresh ${NETWORK_LABELS[network]} balance`"
        title="Refresh"
        @click="refresh(network)"
      >
        <span v-if="state.loading" class="spinner" />
        <Icon v-else name="refresh" :size="15" />
      </button>
    </header>

    <div v-if="state.error" class="err">
      <p>{{ state.error }}</p>
      <button class="link-btn" type="button" @click="refresh(network)">Try again</button>
    </div>

    <template v-else>
      <p class="amount">
        <span v-if="state.data">{{ formatGala(state.data.available, 4) }}</span>
        <span v-else class="skeleton" />
        <span class="unit">GALA</span>
      </p>
      <p class="sub">available</p>

      <dl v-if="state.data && state.data.locked.gt(0)" class="rows">
        <div><dt>Total</dt><dd>{{ formatGala(state.data.total) }}</dd></div>
        <div><dt>Locked</dt><dd>{{ formatGala(state.data.locked) }}</dd></div>
      </dl>

      <a
        v-if="network === 'mainnet' && state.data && state.data.total.isZero()"
        class="get-gala"
        :href="GET_GALA_URL"
        target="_blank"
        rel="noopener noreferrer"
      >
        Get GALA on GalaSwap <Icon name="external" :size="13" />
      </a>
    </template>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import Icon from './Icon.vue'
import { useBalances } from '../composables/useBalances'
import { formatGala } from '../lib/format'
import { GET_GALA_URL, NETWORK_LABELS, type Network } from '../config/network'

const props = defineProps<{ network: Network }>()
const { balances, refresh } = useBalances()
const state = computed(() => balances[props.network])
</script>

<style scoped>
.balance {
  --net-color: var(--mainnet);
  position: relative;
  overflow: hidden;
}

.balance.testnet {
  --net-color: var(--testnet);
}

.balance::before {
  content: '';
  position: absolute;
  inset: 0 0 auto;
  height: 2px;
  background: linear-gradient(90deg, var(--net-color), transparent);
  opacity: 0.8;
}

.head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: -6px -8px 10px 0;
}

.net {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--muted);
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--net-color);
  box-shadow: 0 0 10px var(--net-color);
}

.amount {
  display: flex;
  align-items: baseline;
  gap: 8px;
  font-size: 32px;
  font-weight: 700;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
}

.unit {
  font-size: 15px;
  font-weight: 600;
  color: var(--muted);
}

.sub {
  font-size: 13px;
  color: var(--faint);
}

.skeleton {
  display: inline-block;
  width: 140px;
  height: 30px;
  border-radius: 8px;
  background: linear-gradient(90deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.05));
  background-size: 200% 100%;
  animation: shimmer 1.2s linear infinite;
}

@keyframes shimmer {
  to {
    background-position: -200% 0;
  }
}

.rows {
  margin: 14px 0 0;
  padding-top: 12px;
  border-top: 1px solid var(--border);
  font-size: 13px;
  display: grid;
  gap: 4px;
}

.rows div {
  display: flex;
  justify-content: space-between;
}

.rows dt {
  color: var(--muted);
}

.rows dd {
  margin: 0;
  font-variant-numeric: tabular-nums;
}

.get-gala {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-top: 14px;
  font-size: 13px;
  font-weight: 600;
}

.err {
  color: var(--danger);
  font-size: 14px;
}

.link-btn {
  margin-top: 6px;
  padding: 0;
  border: none;
  background: none;
  color: var(--accent-hover);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
</style>
