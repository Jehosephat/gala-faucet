<template>
  <form class="form" novalidate @submit.prevent="submit">
    <AmountInput
      id="burn-amount"
      v-model="amount"
      label="Burn on mainnet"
      :available="available"
      :max="maxAmount"
      :invalid="!!amountError"
      :disabled="busy"
    />
    <p v-if="amountError" class="hint error">{{ amountError }}</p>

    <div class="preview">
      <div>
        <span class="k">You receive on testnet</span>
        <span class="v">{{ receive }} <small>GALA</small></span>
      </div>
      <span class="rate">1 : {{ FAUCET_MULTIPLIER }}</span>
    </div>

    <button class="btn btn-primary btn-block" type="submit" :disabled="!canSubmit">
      <span v-if="busy" class="spinner" />
      <Icon v-else name="flame" />
      {{ busy ? 'Confirm in your wallet…' : 'Burn for testnet GALA' }}
    </button>
    <p class="hint center">Burning is permanent · ~{{ ESTIMATED_FEE }} GALA network fee</p>

    <StatusNote v-if="result" :kind="result.kind" :transaction-id="result.transactionId">
      {{ result.message }}
    </StatusNote>
  </form>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import AmountInput from './AmountInput.vue'
import StatusNote from './StatusNote.vue'
import Icon from './Icon.vue'
import { useWallet } from '../composables/useWallet'
import { useBalances } from '../composables/useBalances'
import { describeError, submitSigned } from '../lib/gateway'
import { BigNumber, formatGala } from '../lib/format'
import { ESTIMATED_FEE, FAUCET_MULTIPLIER, MIN_BURN } from '../config/network'
import { tokenConfig } from '../config/tokens'

const { client, address } = useWallet()
const { balances, refreshAll } = useBalances()

const amount = ref('')
const busy = ref(false)
const result = ref<{ kind: 'success' | 'error'; message: string; transactionId?: string } | null>(null)

const available = computed(() => balances.mainnet.data?.available ?? null)
const maxAmount = computed(() =>
  available.value ? BigNumber.max(available.value.minus(ESTIMATED_FEE), 0) : null
)
const amountBn = computed(() => (amount.value ? new BigNumber(amount.value) : null))

const receive = computed(() => formatGala(amountBn.value ? amountBn.value.times(FAUCET_MULTIPLIER) : 0))

const amountError = computed(() => {
  const a = amountBn.value
  if (!a) return ''
  if (!a.isFinite() || a.lt(MIN_BURN)) return `Minimum burn is ${MIN_BURN} GALA.`
  if (available.value && a.gt(available.value)) {
    return `You only have ${formatGala(available.value)} GALA available.`
  }
  return ''
})

const canSubmit = computed(() => !busy.value && !!client.value && !!amountBn.value && !amountError.value)

watch(amount, () => {
  if (result.value?.kind === 'error') result.value = null
})

async function submit() {
  if (!canSubmit.value || !client.value) return
  busy.value = true
  result.value = null
  const quantity = amount.value

  try {
    const dto = {
      owner: address.value,
      tokenInstances: [{ quantity, tokenInstanceKey: tokenConfig.mainnet }],
      uniqueKey: `testnet-faucet-burn-${Date.now()}`
    }
    const signed = await client.value.sign('BurnTokens', dto)
    const { transactionId } = await submitSigned('mainnet', 'BurnTokens', signed)

    result.value = {
      kind: 'success',
      message: `Burned ${formatGala(quantity)} GALA. Testnet GALA will arrive shortly.`,
      transactionId
    }
    amount.value = ''
    refreshAll()
  } catch (err) {
    result.value = { kind: 'error', message: describeError(err) }
  } finally {
    busy.value = false
  }
}
</script>

<style scoped>
.form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form > .hint {
  margin-top: -8px;
}

.center {
  text-align: center;
}

.preview {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-radius: var(--radius-sm);
  background: rgba(245, 181, 68, 0.08);
  border: 1px solid rgba(245, 181, 68, 0.25);
}

.preview div {
  display: flex;
  flex-direction: column;
}

.k {
  font-size: 13px;
  color: var(--muted);
}

.v {
  font-size: 20px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.v small {
  font-size: 13px;
  color: var(--muted);
}

.rate {
  font-size: 13px;
  font-weight: 700;
  color: var(--testnet);
}
</style>
