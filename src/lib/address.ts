import { keccak_256 } from '@noble/hashes/sha3'
import { bytesToHex } from '@noble/hashes/utils'

/**
 * EIP-55 checksum for a 40-char hex address (no 0x). Throws if the input is
 * mixed-case but the checksum doesn't match, which usually means a typo.
 */
export function checksumAddress(hex40: string): string {
  const lower = hex40.toLowerCase()
  const hash = bytesToHex(keccak_256(lower))
  const checksummed = [...lower]
    .map((ch, i) => (parseInt(hash[i], 16) >= 8 ? ch.toUpperCase() : ch))
    .join('')

  const mixedCase = hex40 !== lower && hex40 !== hex40.toUpperCase()
  if (mixedCase && hex40 !== checksummed) throw new Error('Bad address checksum')
  return checksummed
}

export type RecipientCheck = { value?: string; error?: string }

/** Normalize 0x… / eth|… / prefix|… input into a GalaChain user ref. */
export function parseRecipient(raw: string, self: string): RecipientCheck {
  const input = raw.trim()
  if (!input) return {}

  let value: string
  const eth = input.match(/^(?:0x|eth\|)([0-9a-fA-F]{40})$/)
  if (eth) {
    try {
      value = `eth|${checksumAddress(eth[1])}`
    } catch {
      return { error: "That address's checksum doesn't match — double-check it." }
    }
  } else if (/^[a-zA-Z][a-zA-Z0-9_-]*\|[a-zA-Z0-9._:-]+$/.test(input) && !input.startsWith('eth|')) {
    value = input
  } else {
    return { error: 'Enter a 0x address or a GalaChain address like eth|… or client|…' }
  }

  if (value.toLowerCase() === self.toLowerCase()) return { error: "That's your own address." }
  return { value }
}
