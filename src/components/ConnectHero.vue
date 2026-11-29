<template>
  <section class="hero">
    <img src="../assets/galafaucet.png" alt="" class="art" width="190" height="380" />
    <div class="copy">
      <h1>Your GALA on GalaChain,<br />mainnet and testnet.</h1>
      <p class="lede">
        Check balances on both networks and send GALA to any GalaChain address — signed by your own wallet,
        nothing stored here.
      </p>

      <div class="cta">
        <button v-if="hasProvider" class="btn btn-primary" type="button" :disabled="connecting" @click="connect">
          <span v-if="connecting" class="spinner" />
          <Icon v-else name="wallet" />
          {{ connecting ? 'Check your wallet…' : 'Connect wallet' }}
        </button>
        <a v-else class="btn btn-primary" href="https://metamask.io/download/" target="_blank" rel="noopener noreferrer">
          <Icon name="external" /> Install MetaMask
        </a>
      </div>

      <StatusNote v-if="error" kind="error" class="note">{{ error }}</StatusNote>
      <p v-else-if="!hasProvider" class="hint">
        No browser wallet detected. Install MetaMask (or another EIP-1193 wallet), then reload this page.
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
import Icon from './Icon.vue'
import StatusNote from './StatusNote.vue'
import { useWallet } from '../composables/useWallet'

const { hasProvider, connecting, error, connect } = useWallet()
</script>

<style scoped>
.hero {
  display: grid;
  grid-template-columns: auto 1fr;
  align-items: center;
  gap: 56px;
  max-width: 820px;
  margin: 48px auto 0;
}

.art {
  width: 190px;
  height: auto;
  filter: drop-shadow(0 20px 60px rgba(77, 124, 255, 0.45));
}

h1 {
  font-size: clamp(28px, 4vw, 40px);
  line-height: 1.15;
  letter-spacing: -0.025em;
}

.lede {
  margin-top: 16px;
  max-width: 46ch;
  color: var(--muted);
  font-size: 16px;
}

.cta {
  margin-top: 28px;
}

.cta .btn {
  padding: 13px 22px;
  font-size: 16px;
}

.cta a.btn:hover {
  text-decoration: none;
}

.note,
.hint {
  margin-top: 16px;
  max-width: 46ch;
}

@media (max-width: 680px) {
  .hero {
    grid-template-columns: 1fr;
    gap: 24px;
    text-align: center;
    margin-top: 24px;
  }

  .art {
    width: 110px;
    margin: 0 auto;
  }

  .lede,
  .note,
  .hint {
    margin-left: auto;
    margin-right: auto;
  }
}
</style>
