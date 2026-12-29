<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import GameBoard from '../components/GameBoard.vue'
import GuideModal from '../components/GuideModal.vue'
import ShopModal from '../components/ShopModal.vue'
import ToastStack from '../components/ToastStack.vue'
import VillageSidebar from '../components/VillageSidebar.vue'
import WinModal from '../components/WinModal.vue'
import { toast } from '../game/toast'
import {
  beginGame,
  formatTime,
  game,
  resetGame,
  startClock,
  stopClock,
} from '../game/village'

const emit = defineEmits<{
  (event: 'back'): void
}>()

const shopOpen = ref(false)
const winOpen = ref(false)
const coinPulseSeq = ref(0)

const introOpen = computed(() => game.startedAt === null)

const elapsedMs = computed(() => {
  if (game.startedAt === null) return 0
  const end = game.finishedAt ?? game.now
  return Math.max(0, end - game.startedAt)
})

const elapsedLabel = computed(() => formatTime(elapsedMs.value))

watch(
  () => game.coins,
  () => {
    coinPulseSeq.value += 1
  },
)

watch(
  () => game.hasWon,
  (won) => {
    if (!won) return
    winOpen.value = true
    shopOpen.value = false
  },
)

function handleStart(): void {
  beginGame()
  toast('先把村民、土豆和土地叠在一起吧！', 'info')
}

function handleRestart(): void {
  resetGame(true)
  shopOpen.value = false
  winOpen.value = false
  toast('新的一局开始啦，加油！', 'info')
}

function handleBack(): void {
  resetGame(false)
  emit('back')
}

function closeWin(): void {
  winOpen.value = false
}

onMounted(() => {
  startClock()
})

onBeforeUnmount(() => {
  stopClock()
})
</script>

<template>
  <div class="app-shell">
    <div class="page-container">
      <header class="site-header">
        <div class="brand">
          <button
            class="header-btn back-map"
            type="button"
            title="返回游戏地图"
            aria-label="返回游戏地图"
            @click="handleBack"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M19 12H5m6-6-6 6 6 6" />
            </svg>
          </button>
        </div>

        <div class="header-tools">
          <div class="header-stat header-stat--time" title="本局用时">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="8.5" />
              <path d="M12 7.5V12l3 2" />
            </svg>
            <span class="stat-label">用时</span>
            <strong class="stat-number">{{ elapsedLabel }}</strong>
          </div>

          <div class="header-stat header-stat--coin" title="金币">
            <span class="coin-disc" aria-hidden="true"></span>
            <strong :key="coinPulseSeq" class="stat-number coin-number">{{ game.coins }}</strong>
            <span class="stat-label">金币</span>
          </div>

          <button class="header-btn" type="button" @click="handleRestart">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 12a7 7 0 1 0 2.2-5.1M5 5v4h4" />
            </svg>
            <span>重开</span>
          </button>
        </div>
      </header>

      <main class="workspace">
        <GameBoard @open-shop="shopOpen = true" />
        <VillageSidebar class="sidebar-slot" />
      </main>
    </div>

    <ToastStack />

    <GuideModal v-if="introOpen" @start="handleStart" @close="handleBack" />

    <ShopModal v-if="shopOpen && !introOpen" @close="shopOpen = false" />
    <WinModal
      v-if="winOpen && !introOpen"
      @restart="handleRestart"
      @continue="closeWin"
    />
  </div>
</template>

<style scoped>
.app-shell {
  position: relative;
  min-height: 100vh;
  overflow: hidden;
  padding-bottom: 30px;
  background:
    radial-gradient(ellipse 52% 40% at 8% 0%, rgba(247, 215, 148, 0.38), transparent 66%),
    radial-gradient(ellipse 46% 38% at 96% 6%, rgba(163, 194, 152, 0.34), transparent 68%),
    linear-gradient(180deg, #f8f2e4 0%, #f4efdf 52%, #ede8d7 100%);
}

.app-shell::before {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image: radial-gradient(rgba(86, 100, 64, 0.08) 1px, transparent 1.4px);
  background-size: 23px 23px;
  -webkit-mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.65), transparent 58%);
  mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.65), transparent 58%);
}

.page-container {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 1440px;
  margin: 0 auto;
  padding: 0 28px;
}

.site-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 16px 0 15px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.header-tools {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
}

.header-stat {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 38px;
  padding: 0 13px;
  border: 1px solid rgba(128, 128, 100, 0.2);
  border-radius: 999px;
  background: rgba(255, 250, 238, 0.78);
  color: #7e836f;
  font-size: 11px;
  line-height: 1;
  white-space: nowrap;
  box-shadow: 0 2px 0 rgba(166, 155, 125, 0.2);
}

.header-stat svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: #809073;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.stat-number {
  color: #40533a;
  font-size: 13px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
}

.coin-disc {
  display: inline-block;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #ffe6a0, #dca643 72%);
  box-shadow: inset 0 0 0 1px rgba(142, 93, 25, 0.35);
}

.coin-number {
  display: inline-block;
  color: #8a5a19;
  animation: coin-pop 0.28s ease;
}

@keyframes coin-pop {
  0% {
    transform: scale(1);
  }
  45% {
    transform: scale(1.28);
    color: #c18a28;
  }
  100% {
    transform: scale(1);
  }
}

.header-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 38px;
  padding: 0 13px;
  border: 1px solid rgba(107, 116, 88, 0.25);
  border-radius: 999px;
  background: rgba(255, 250, 238, 0.72);
  color: #52634b;
  font-size: 12px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: 0.02em;
  cursor: pointer;
  box-shadow: 0 2px 0 rgba(166, 155, 125, 0.25);
  transition:
    transform 0.15s ease,
    background 0.15s ease;
}

.header-btn svg {
  width: 15px;
  height: 15px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.header-btn:hover {
  background: #fffbf0;
  transform: translateY(-1px);
}

.workspace {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: 22px;
  align-items: start;
}

.sidebar-slot {
  position: sticky;
  top: 16px;
}

@media (max-width: 1120px) {
  .page-container {
    padding: 0 20px;
  }

  .workspace {
    grid-template-columns: minmax(0, 1fr) 252px;
    gap: 16px;
  }

  .sidebar-slot {
    top: 12px;
  }
}

@media (max-width: 840px) {
  .page-container {
    padding: 0 18px;
  }

  .workspace {
    grid-template-columns: 1fr;
    gap: 18px;
  }

  .sidebar-slot {
    position: static;
  }
}

@media (max-width: 760px) {
  .page-container {
    padding: 0 14px;
  }

  .site-header {
    flex-wrap: wrap;
    padding: 12px 0 12px;
  }

  .header-tools {
    width: 100%;
    justify-content: flex-start;
  }

  .header-btn,
  .header-stat {
    min-height: 34px;
    padding: 0 10px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .coin-number {
    animation: none;
  }
}
</style>
