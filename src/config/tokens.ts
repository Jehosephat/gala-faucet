import type { Network } from './network'

export interface TokenClassKey {
  collection: string
  category: string
  type: string
  additionalKey: string
}

export interface TokenInstanceKey extends TokenClassKey {
  instance: string
}

const GALA: TokenInstanceKey = {
  collection: 'GALA',
  category: 'Unit',
  type: 'none',
  additionalKey: 'none',
  instance: '0'
}

export const tokenConfig: Record<Network, TokenInstanceKey> = {
  mainnet: GALA,
  testnet: GALA
}

/** FetchBalances rejects `instance`, so strip it down to the class key. */
export function classKey({ instance: _instance, ...key }: TokenInstanceKey): TokenClassKey {
  return key
}
