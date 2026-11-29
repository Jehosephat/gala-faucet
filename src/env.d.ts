/// <reference types="vite/client" />

// All optional: defaults live in src/config/network.ts. Anything prefixed
// VITE_ is compiled into the public bundle, so never put a secret here.
interface ImportMetaEnv {
  readonly VITE_MAINNET_GATEWAY_TOKEN_API?: string
  readonly VITE_TESTNET_GATEWAY_TOKEN_API?: string
  readonly VITE_FAUCET_MULTIPLIER?: string
  readonly VITE_ENABLE_BURN?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
