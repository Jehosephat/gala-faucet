import { markRaw, reactive, watch } from 'vue'
import { describeError, fetchGalaBalance, type GalaBalance } from '../lib/gateway'
import type { Network } from '../config/network'
import { useWallet } from './useWallet'

interface BalanceState {
  data: GalaBalance | null
  loading: boolean
  error: string
}

const empty = (): BalanceState => ({ data: null, loading: false, error: '' })

// Cast: Vue's deep-unwrap typing would otherwise strip BigNumber's class type.
const balances = reactive({
  mainnet: empty(),
  testnet: empty()
}) as Record<Network, BalanceState>

let watching = false

async function refresh(network: Network) {
  const { address } = useWallet()
  const owner = address.value
  if (!owner) return

  const state = balances[network]
  state.loading = true
  state.error = ''
  try {
    const data = await fetchGalaBalance(network, owner)
    // Ignore a stale response if the account changed mid-request.
    if (owner === address.value) state.data = markRaw(data)
  } catch (err) {
    if (owner === address.value) {
      state.error = describeError(err)
      state.data = null
    }
  } finally {
    state.loading = false
  }
}

function refreshAll() {
  return Promise.all([refresh('mainnet'), refresh('testnet')])
}

export function useBalances() {
  if (!watching) {
    watching = true
    const { address } = useWallet()
    watch(
      address,
      (addr) => {
        balances.mainnet = empty()
        balances.testnet = empty()
        if (addr) refreshAll()
      },
      { immediate: true }
    )
  }
  return { balances, refresh, refreshAll }
}
