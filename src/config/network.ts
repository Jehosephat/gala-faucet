// Public network configuration. None of these values are secrets — they end up
// in the browser bundle — so sensible defaults live here and env vars are only
// needed to override them (e.g. for a local or staging gateway).

export type Network = 'mainnet' | 'testnet'

const env = import.meta.env

export const GATEWAYS: Record<Network, string> = {
  mainnet:
    env.VITE_MAINNET_GATEWAY_TOKEN_API ||
    'https://gateway-mainnet.galachain.com/api/asset/token-contract',
  testnet:
    env.VITE_TESTNET_GATEWAY_TOKEN_API ||
    'https://gateway-testnet.galachain.com/api/asset/token-contract'
}

export const NETWORK_LABELS: Record<Network, string> = {
  mainnet: 'Mainnet',
  testnet: 'Testnet'
}

/** Testnet GALA received per mainnet GALA burned. */
export const FAUCET_MULTIPLIER = Number(env.VITE_FAUCET_MULTIPLIER) || 1

/**
 * Burning mainnet GALA is only useful while something is minting testnet GALA
 * in return. Keep this off unless that process is running, otherwise users
 * destroy tokens and get nothing back.
 */
export const BURN_ENABLED = env.VITE_ENABLE_BURN === 'true'

/** Rough per-transaction GalaChain fee, used to keep "Max" from overspending. */
export const ESTIMATED_FEE = 1

export const MIN_BURN = 0.1
export const MIN_TRANSFER = 0.00000001

export const GET_GALA_URL = 'https://galaswap.gala.com/?viewProduct=66a8ed9e4d218b9606182ea7'
