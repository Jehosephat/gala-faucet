import BigNumber from 'bignumber.js'

export { BigNumber }

/** Human-friendly GALA amount: thousands separators, up to 8 decimals. */
export function formatGala(value: BigNumber.Value | null | undefined, maxDecimals = 8): string {
  if (value === null || value === undefined) return '—'
  const bn = new BigNumber(value)
  if (!bn.isFinite()) return '—'
  return bn.decimalPlaces(maxDecimals, BigNumber.ROUND_DOWN).toFormat()
}

/**
 * Keep an amount input to digits and a single decimal point, with at most 8
 * decimal places and no redundant leading zeros.
 */
export function sanitizeAmount(raw: string): string {
  let v = raw.replace(/,/g, '').replace(/[^\d.]/g, '')
  const dot = v.indexOf('.')
  if (dot !== -1) {
    v = v.slice(0, dot + 1) + v.slice(dot + 1).replace(/\./g, '').slice(0, 8)
  }
  if (v.startsWith('.')) v = `0${v}`
  v = v.replace(/^0+(?=\d)/, '')
  return v
}

export function shortenAddress(address: string, lead = 6, tail = 4): string {
  if (address.length <= lead + tail + 1) return address
  return `${address.slice(0, lead)}…${address.slice(-tail)}`
}
