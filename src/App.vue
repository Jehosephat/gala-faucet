<template>
  <div class="shell">
    <header class="topbar">
      <a class="brand" href="./" aria-label="Gala Faucet home">
        <img src="./assets/galafaucet.png" alt="" class="mark" width="16" height="32" />
        <span>Gala Faucet</span>
      </a>
      <WalletChip v-if="isConnected" />
    </header>

    <main>
      <ConnectHero v-if="!isConnected" />

      <div v-else class="dashboard">
        <div class="balances">
          <BalanceCard network="mainnet" />
          <BalanceCard network="testnet" />
        </div>
        <ActionPanel />
      </div>
    </main>

    <footer class="foot">
      <span>Transactions are signed in your wallet and sent straight to GalaChain gateways.</span>
      <a href="https://github.com/Jehosephat/gala-faucet" target="_blank" rel="noopener noreferrer">Source</a>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import WalletChip from './components/WalletChip.vue'
import ConnectHero from './components/ConnectHero.vue'
import BalanceCard from './components/BalanceCard.vue'
import ActionPanel from './components/ActionPanel.vue'
import { useWallet } from './composables/useWallet'
import { useBalances } from './composables/useBalances'

const { isConnected, restore } = useWallet()
useBalances()

onMounted(restore)
</script>

<style>
@import './assets/main.css';

.shell {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  max-width: 1040px;
  margin: 0 auto;
  padding: 0 24px;
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  height: 72px;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: var(--text);
  font-weight: 700;
  font-size: 17px;
  letter-spacing: -0.01em;
}

.brand:hover {
  text-decoration: none;
}

.mark {
  height: 28px;
  width: auto;
}

main {
  flex: 1;
  padding: 24px 0 48px;
}

.dashboard {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: 20px;
  align-items: start;
}

.balances {
  display: grid;
  gap: 20px;
}

.foot {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 20px 0 28px;
  border-top: 1px solid var(--border);
  font-size: 13px;
  color: var(--faint);
}

@media (max-width: 820px) {
  .dashboard {
    grid-template-columns: 1fr;
  }

  .balances {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 560px) {
  .shell {
    padding: 0 16px;
  }

  .balances {
    grid-template-columns: 1fr;
  }

  .foot {
    flex-direction: column;
  }
}
</style>
