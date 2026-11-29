# Gala Faucet

A small, static Vue app for GalaChain GALA holders. With a browser wallet (MetaMask) you can:

- see your GALA balance on **mainnet** and **testnet**, including locked amounts
- **transfer** mainnet GALA to any GalaChain address (`0x…`, `eth|…`, `client|…`)
- **burn** mainnet GALA for testnet GALA, when the faucet is enabled (off by default; see below)

Everything is signed in your wallet and sent straight to the public GalaChain gateways. There is no backend.

Live: https://jehosephat.github.io/gala-faucet/

## Development

Requires Node 20+.

```bash
npm install
npm run dev          # http://localhost:3000/gala-faucet/
npm run type-check
npm run build        # outputs dist/
```

## Configuration

All settings are optional and go in a `.env` file. Anything prefixed with `VITE_` is compiled into the
**public** JavaScript bundle, so never put a private key or other secret here.

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_MAINNET_GATEWAY_TOKEN_API` | `https://gateway-mainnet.galachain.com/api/asset/token-contract` | Mainnet token contract |
| `VITE_TESTNET_GATEWAY_TOKEN_API` | `https://gateway-testnet.galachain.com/api/asset/token-contract` | Testnet token contract |
| `VITE_FAUCET_MULTIPLIER` | `1` | Testnet GALA shown per mainnet GALA burned |
| `VITE_ENABLE_BURN` | off | Set to `true` to show the burn form |

### About the burn faucet

The burn form only burns mainnet GALA. Minting the matching testnet GALA has to happen somewhere trusted, such as a
backend that watches for burns with a `testnet-faucet-burn-` unique key. It must never happen in this browser app,
because that would put the minting key in the public bundle. Leave `VITE_ENABLE_BURN` off unless that minting process
is running, or users will burn GALA and get nothing back.

## Deployment

Every push to `main` runs `.github/workflows/deploy.yml`. It type-checks, builds and publishes `dist/` to the
`gh-pages` branch. To set the multiplier and burn toggle, use repository **variables** (Settings → Secrets and
variables → Actions → Variables) named `VITE_FAUCET_MULTIPLIER` and `VITE_ENABLE_BURN`.

## Layout

```
src/
  App.vue                    page shell: header, connect hero or dashboard
  config/network.ts          gateways, multiplier, fee, feature flags
  config/tokens.ts           GALA token keys
  composables/useWallet.ts   MetaMask session (lazy-loads @gala-chain/connect)
  composables/useBalances.ts shared balance state for both networks
  lib/gateway.ts             FetchBalances / signed submits and error handling
  lib/address.ts             recipient parsing and EIP-55 checksums
  lib/format.ts              amount formatting and input sanitizing
  components/                BalanceCard, ActionPanel, TransferForm, BurnForm, …
```
