import { computed, ref, shallowRef } from 'vue'
import type { MetamaskConnectClient } from '@gala-chain/connect'
import { describeError } from '../lib/gateway'

const REMEMBER_KEY = 'gala-faucet:connected'

type InjectedProvider = { request(args: { method: string }): Promise<unknown> }
const injected = (): InjectedProvider | undefined =>
  (window as unknown as { ethereum?: InjectedProvider }).ethereum

// Module-level state: every component shares one wallet session.
const client = shallowRef<MetamaskConnectClient | null>(null)
const address = ref('') // GalaChain form, e.g. eth|AbC…
const connecting = ref(false)
const error = ref('')
const hasProvider = ref(typeof window !== 'undefined' && !!injected())

async function getClient(): Promise<MetamaskConnectClient> {
  if (!client.value) {
    // Loaded on demand: the library is large, and its constructor throws when
    // no injected provider exists, so only build it once the user connects.
    const { MetamaskConnectClient } = await import('@gala-chain/connect')
    const c = new MetamaskConnectClient()
    c.on('accountChanged', (galaAddress) => {
      address.value = galaAddress ?? ''
      if (!galaAddress) localStorage.removeItem(REMEMBER_KEY)
    })
    client.value = c
  }
  return client.value
}

async function connect() {
  error.value = ''
  hasProvider.value = !!injected()
  if (!hasProvider.value) {
    error.value = 'No Ethereum wallet found. Install MetaMask (or another browser wallet) to continue.'
    return
  }

  connecting.value = true
  try {
    const c = await getClient()
    address.value = await c.connect()
    localStorage.setItem(REMEMBER_KEY, '1')
  } catch (err) {
    error.value = describeError(err)
  } finally {
    connecting.value = false
  }
}

function disconnect() {
  // Wallets can't be disconnected programmatically; forget the session locally.
  address.value = ''
  localStorage.removeItem(REMEMBER_KEY)
}

/** Silently restore a previous session if the wallet still authorizes this site. */
async function restore() {
  const provider = injected()
  if (!provider) return
  // Warm the wallet library in the background so "Connect" responds instantly.
  setTimeout(() => import('@gala-chain/connect').catch(() => {}), 1000)
  if (localStorage.getItem(REMEMBER_KEY) !== '1') return
  try {
    const accounts = (await provider.request({ method: 'eth_accounts' })) as string[]
    if (accounts.length > 0) await connect()
  } catch {
    // Not fatal — the user can still click Connect.
  }
}

export function useWallet() {
  return {
    client,
    address,
    connecting,
    error,
    hasProvider,
    isConnected: computed(() => !!address.value && !!client.value),
    connect,
    disconnect,
    restore
  }
}
