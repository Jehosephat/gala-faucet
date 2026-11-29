<template>
  <form class="form" novalidate @submit.prevent="submit">
    <div class="field">
      <label class="field-label" for="transfer-to"><span>Recipient</span></label>
      <input
        id="transfer-to"
        v-model="to"
        class="input mono"
        :class="{ invalid: !!recipient.error }"
        type="text"
        autocomplete="off"
        spellcheck="false"
        placeholder="0x…, eth|…, or client|…"
        :disabled="busy"
      />
      <p v-if="recipient.error" class="hint error">{{ recipient.error }}</p>
      <p v-else-if="recipient.value && recipient.value !== to.trim()" class="hint">
        Sends to <span class="mono">{{ recipient.value }}</span>
      </p>
    </div>

    <AmountInput
      id="transfer-amount"
      v-model="amount"
      label="Amount"
      :available="available"
      :max="maxAmount"
      :invalid="!!amountError"
      :disabled="busy"
    />
    <p v-if="amountError" class="hint error">{{ amountError }}</p>
    <p v-else-if="feeWarning" class="hint">{{ feeWarning }}</p>

    <button class="btn btn-primary btn-block" type="submit" :disabled="!canSubmit">
      <span v-if="busy" class="spinner" />
      <Icon v-else name="send" />
      {{ busy ? 'Confirm in your wallet…' : 'Send GALA' }}
    </button>
    <p class="hint center">Mainnet transfer · ~{{ ESTIMATED_FEE }} GALA network fee</p>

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
import { parseRecipient } from '../lib/address'
import { BigNumber, formatGala } from '../lib/format'
import { ESTIMATED_FEE, MIN_TRANSFER } from '../config/network'
import { tokenConfig } from '../config/tokens'

const { client, address } = useWallet()
const { balances, refreshAll } = useBalances()

const to = ref('')
const amount = ref('')
const busy = ref(false)
const result = ref<{ kind: 'success' | 'error'; message: string; transactionId?: string } | null>(null)

const available = computed(() => balances.mainnet.data?.available ?? null)
const maxAmount = computed(() =>
  available.value ? BigNumber.max(available.value.minus(ESTIMATED_FEE), 0) : null
)

const recipient = computed(() => parseRecipient(to.value, address.value))

const amountBn = computed(() => (amount.value ? new BigNumber(amount.value) : null))

const amountError = computed(() => {
  const a = amountBn.value
  if (!a) return ''
  if (!a.isFinite() || a.lt(MIN_TRANSFER)) return `Minimum is ${MIN_TRANSFER} GALA.`
  if (available.value && a.gt(available.value)) {
    return `You only have ${formatGala(available.value)} GALA available.`
  }
  return ''
})

const feeWarning = computed(() => {
  const a = amountBn.value
  if (!a || !available.value || amountError.value) return ''
  return a.plus(ESTIMATED_FEE).gt(available.value)
    ? `Leave about ${ESTIMATED_FEE} GALA for the network fee or the transfer may fail.`
    : ''
})

const canSubmit = computed(
  () => !busy.value && !!client.value && !!recipient.value.value && !!amountBn.value && !amountError.value
)

watch([to, amount], () => {
  if (result.value?.kind === 'error') result.value = null
})

async function submit() {
  if (!canSubmit.value || !client.value) return
  busy.value = true
  result.value = null
  const quantity = amount.value
  const dest = recipient.value.value!

  try {
    const dto = {
      from: address.value,
      to: dest,
      quantity,
      tokenInstance: tokenConfig.mainnet,
      uniqueKey: `gala-faucet-transfer-${Date.now()}`
    }
    const signed = await client.value.sign('TransferToken', dto)
    const { transactionId } = await submitSigned('mainnet', 'TransferToken', signed)

    result.value = { kind: 'success', message: `Sent ${formatGala(quantity)} GALA to ${dest}.`, transactionId }
    to.value = ''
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

.form .btn {
  margin-top: 4px;
}

.form > .hint {
  margin-top: -8px;
}

.center {
  text-align: center;
}

.hint .mono {
  overflow-wrap: anywhere;
}
</style>
