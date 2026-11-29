import { BigNumber } from './format'
import { GATEWAYS, type Network } from '../config/network'
import { classKey, tokenConfig } from '../config/tokens'

export class GatewayError extends Error {}

interface TokenHold {
  quantity: string
  expires?: number
}

interface TokenBalanceResponse {
  quantity: string
  lockedHolds?: TokenHold[]
}

export interface GalaBalance {
  total: BigNumber
  locked: BigNumber
  available: BigNumber
}

async function post<T>(network: Network, method: string, body: unknown): Promise<T> {
  let res: Response
  try {
    res = await fetch(`${GATEWAYS[network]}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    })
  } catch {
    throw new GatewayError(`Couldn't reach the GalaChain ${network} gateway. Check your connection and try again.`)
  }

  const json = await res.json().catch(() => null)
  if (!res.ok || !json || json.Status === 0) {
    const message = json?.error?.Message || json?.message || `${method} failed (HTTP ${res.status})`
    throw new GatewayError(message)
  }
  return json as T
}

export async function fetchGalaBalance(network: Network, owner: string): Promise<GalaBalance> {
  const { Data } = await post<{ Data: TokenBalanceResponse[] }>(network, 'FetchBalances', {
    owner,
    ...classKey(tokenConfig[network])
  })

  const now = Date.now()
  const total = Data.reduce((sum, b) => sum.plus(b.quantity), new BigNumber(0))
  const locked = Data.flatMap((b) => b.lockedHolds ?? [])
    // An expired hold no longer restricts the balance.
    .filter((h) => !h.expires || h.expires > now)
    .reduce((sum, h) => sum.plus(h.quantity), new BigNumber(0))

  return { total, locked, available: BigNumber.max(total.minus(locked), 0) }
}

export interface SubmitResult {
  transactionId?: string
}

export async function submitSigned(network: Network, method: string, signedDto: unknown): Promise<SubmitResult> {
  const json = await post<{ transactionId?: string; Hash?: string }>(network, method, signedDto)
  return { transactionId: json.transactionId ?? json.Hash }
}

/** Turn wallet / gateway / unknown errors into a sentence a user can act on. */
export function describeError(err: unknown): string {
  const message = err instanceof Error ? err.message : String(err)
  if (/user (rejected|denied)|ACTION_REJECTED|4001/i.test(message)) {
    return 'Request cancelled in your wallet.'
  }
  if (err instanceof GatewayError) return message
  return message || 'Something went wrong. Please try again.'
}
