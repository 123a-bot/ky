<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import CardGlyph from '../components/CardGlyph.vue'
import { CARD_DEFS } from '../game/content'
import type { CardType } from '../game/types'

const emit = defineEmits<{ (event: 'back'): void }>()

interface FlipCard {
  id: number
  type: CardType
  flipped: boolean
}

const pairTypes: CardType[] = [
  'villager',
  'child',
  'potato',
  'bakedPotato',
  'land',
  'house',
  'campfire',
  'merchant',
  'tree',
  'wood',
]

interface Level {
  rows: number
  columns: number
}

const levels: Level[] = [
  { rows: 2, columns: 2 },
  { rows: 2, columns: 4 },
  { rows: 3, columns: 4 },
  { rows: 4, columns: 4 },
]

let nextCardId = 0

function shuffle<T>(items: T[]): T[] {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    const temp = items[i]!
    items[i] = items[j]!
    items[j] = temp
  }
  return items
}

function shuffledDeck(pairCount: number): FlipCard[] {
  const chosen = shuffle([...pairTypes]).slice(0, pairCount)
  const types = shuffle([...chosen, ...chosen])
  return types.map((type) => {
    nextCardId += 1
    return { id: nextCardId, type, flipped: false }
  })
}

const BEST_TIME_KEY = 'fkp-best-time-v1'
const levelIndex = ref(0)
const currentLevel = computed(() => levels[levelIndex.value] ?? levels[0]!)
const gridStyle = computed(() => ({ '--cols': String(currentLevel.value.columns) }))
const cards = ref<FlipCard[]>(
  shuffledDeck((currentLevel.value.rows * currentLevel.value.columns) / 2),
)
const openIds = ref<number[]>([])
const matchedIds = ref<Set<number>>(new Set())
const locked = ref(false)
const elapsedMs = ref(0)
const moves = ref(0)
const bestTimeMs = ref<number | null>(readBestTime())
const showNext = ref(false)
const showWin = ref(false)
const dialogTitle = computed(() => (showWin.value ? '恭喜通关' : `第 ${levelIndex.value + 1} 关完成`))

let closeTimer: ReturnType<typeof setTimeout> | undefined
let clockTimer: ReturnType<typeof setInterval> | undefined
let startedAt = Date.now()

function formatTime(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

function readBestTime(): number | null {
  try {
    const raw = window.localStorage.getItem(BEST_TIME_KEY)
    if (!raw) return null
    const value = Number(raw)
    return Number.isFinite(value) && value > 0 ? value : null
  } catch {
    return null
  }
}

function saveBestTime(value: number): void {
  try {
    window.localStorage.setItem(BEST_TIME_KEY, String(Math.round(value)))
  } catch {
    return
  }
}

function isMatched(id: number): boolean {
  return matchedIds.value.has(id)
}

function stopClock(): void {
  if (clockTimer !== undefined) {
    clearInterval(clockTimer)
    clockTimer = undefined
  }
}

function startClock(): void {
  stopClock()
  startedAt = Date.now()
  elapsedMs.value = 0
  clockTimer = window.setInterval(() => {
    elapsedMs.value = Date.now() - startedAt
  }, 200)
}

function pauseClock(): void {
  if (clockTimer === undefined) return
  stopClock()
  elapsedMs.value = Date.now() - startedAt
}

function resumeClock(): void {
  if (clockTimer !== undefined) return
  startedAt = Date.now() - elapsedMs.value
  clockTimer = window.setInterval(() => {
    elapsedMs.value = Date.now() - startedAt
  }, 200)
}

function clearCloseTimer(): void {
  if (closeTimer !== undefined) {
    clearTimeout(closeTimer)
    closeTimer = undefined
  }
}

function finishGame(): void {
  pauseClock()
  if (bestTimeMs.value === null || elapsedMs.value < bestTimeMs.value) {
    bestTimeMs.value = elapsedMs.value
    saveBestTime(elapsedMs.value)
  }
  showWin.value = true
}

function flip(card: FlipCard): void {
  if (showNext.value || showWin.value || locked.value || card.flipped || isMatched(card.id)) return

  card.flipped = true
  openIds.value.push(card.id)

  if (openIds.value.length < 2) return

  const firstId = openIds.value[0]
  const secondId = openIds.value[1]
  if (firstId === undefined || secondId === undefined) return

  const first = cards.value.find((item) => item.id === firstId)
  const second = cards.value.find((item) => item.id === secondId)
  if (!first || !second) return

  moves.value += 1

  if (first.type === second.type) {
    matchedIds.value.add(first.id)
    matchedIds.value.add(second.id)
    openIds.value = []
    if (matchedIds.value.size === cards.value.length) {
      if (levelIndex.value < levels.length - 1) {
        pauseClock()
        showNext.value = true
      } else {
        finishGame()
      }
    }
    return
  }

  locked.value = true
  closeTimer = setTimeout(() => {
    first.flipped = false
    second.flipped = false
    openIds.value = []
    locked.value = false
    closeTimer = undefined
  }, 800)
}

function prepareLevel(): void {
  clearCloseTimer()
  locked.value = false
  openIds.value = []
  matchedIds.value = new Set()
  showNext.value = false
  showWin.value = false
  cards.value = shuffledDeck((currentLevel.value.rows * currentLevel.value.columns) / 2)
}

function nextLevel(): void {
  if (levelIndex.value >= levels.length - 1) return
  levelIndex.value += 1
  prepareLevel()
  resumeClock()
}

function restart(): void {
  levelIndex.value = 0
  moves.value = 0
  prepareLevel()
  startClock()
}

onMounted(startClock)
onBeforeUnmount(() => {
  stopClock()
  clearCloseTimer()
})
</script>

<template>
  <main class="fkp-game">
    <button class="back-btn" type="button" aria-label="返回地图" @click="emit('back')">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M19 12H5m6-6-6 6 6 6" />
      </svg>
    </button>

    <div class="timer-pill" role="timer" aria-label="已用时">
      <span class="hud-level">第 {{ levelIndex + 1 }} / {{ levels.length }} 关</span>
      <span class="hud-divider" aria-hidden="true"></span>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="13" r="8" />
        <path d="M12 9v4l3 2M9 3h6M12 3v2" />
      </svg>
      <span>{{ formatTime(elapsedMs) }}</span>
    </div>

    <div
      class="flip-grid"
      :style="gridStyle"
      role="group"
      :aria-label="`翻卡牌第 ${levelIndex + 1} 关，${currentLevel.rows} 乘 ${currentLevel.columns}`"
    >
      <button
        v-for="card in cards"
        :key="card.id"
        class="flip-card"
        :class="[
          'tone-' + card.type,
          { 'is-flipped': card.flipped, 'is-matched': isMatched(card.id) },
        ]"
        type="button"
        :disabled="isMatched(card.id)"
        :aria-label="CARD_DEFS[card.type].name"
        :aria-pressed="card.flipped"
        @click="flip(card)"
      >
        <span class="flip-card__inner">
          <span class="flip-card__face flip-card__face--back" aria-hidden="true"></span>

          <span class="flip-card__face flip-card__face--front">
            <span class="flip-card__art">
              <CardGlyph :type="card.type" />
            </span>
            <span class="flip-card__name">{{ CARD_DEFS[card.type].name }}</span>
          </span>
        </span>
      </button>
    </div>

    <div v-if="showNext || showWin" class="win-backdrop">
      <section class="win-dialog" role="dialog" aria-modal="true" aria-labelledby="fkp-win-title">
        <h2 id="fkp-win-title">{{ dialogTitle }}</h2>
        <p v-if="showWin" class="win-summary">
          <span>用时 <strong>{{ formatTime(elapsedMs) }}</strong></span>
          <span>步数 <strong>{{ moves }}</strong></span>
          <span>最佳 <strong>{{ formatTime(bestTimeMs ?? elapsedMs) }}</strong></span>
        </p>
        <div class="win-actions">
          <button v-if="showNext" class="btn btn-primary" type="button" @click="nextLevel">
            下一关
          </button>
          <button v-else class="btn btn-primary" type="button" @click="restart">再玩一次</button>
          <button class="btn btn-secondary" type="button" @click="emit('back')">返回地图</button>
        </div>
      </section>
    </div>
  </main>
</template>

<style scoped>
.fkp-game {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 60px 12px 20px;
  background: #f6f0e1;
  color: #33412d;
}

.back-btn {
  position: fixed;
  top: 18px;
  left: 18px;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 1px solid rgba(107, 116, 88, 0.25);
  border-radius: 50%;
  background: rgba(255, 250, 238, 0.82);
  color: #52634b;
  box-shadow: 0 2px 0 rgba(166, 155, 125, 0.25);
  cursor: pointer;
  transition:
    transform 0.15s ease,
    background 0.15s ease;
}

.back-btn:hover {
  background: #fffbf0;
  transform: translateY(-1px);
}

.back-btn svg {
  width: 17px;
  height: 17px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.timer-pill {
  position: fixed;
  top: 18px;
  left: 50%;
  transform: translateX(-50%);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 40px;
  padding: 0 15px;
  border: 1px solid rgba(107, 116, 88, 0.25);
  border-radius: 999px;
  background: rgba(255, 250, 238, 0.82);
  color: #52634b;
  box-shadow: 0 2px 0 rgba(166, 155, 125, 0.25);
  font-size: 14px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.03em;
  white-space: nowrap;
  pointer-events: none;
}

.timer-pill svg {
  width: 15px;
  height: 15px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.9;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.hud-level {
  font-family: var(--font-display);
  font-size: 15px;
  letter-spacing: 0.06em;
}

.hud-divider {
  width: 1px;
  height: 14px;
  margin: 0 2px;
  background: rgba(107, 116, 88, 0.25);
}

.flip-grid {
  --card-w: clamp(60px, 21vw, 132px);
  display: grid;
  grid-template-columns: repeat(var(--cols, 4), var(--card-w));
  gap: clamp(7px, 1.8vw, 14px);
}

.flip-card {
  width: var(--card-w);
  aspect-ratio: 132 / 158;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
  perspective: 900px;
  -webkit-tap-highlight-color: transparent;
  transition: transform 0.18s ease;
}

.flip-card:hover {
  transform: translateY(-3px);
}

.flip-card.is-matched {
  opacity: 0.42;
  filter: saturate(0.55);
  cursor: default;
  pointer-events: none;
}

.flip-card.is-matched:hover {
  transform: none;
}

.flip-card:focus-visible {
  outline: 3px solid rgba(70, 115, 83, 0.48);
  outline-offset: 4px;
  border-radius: calc(var(--card-w) * 0.136);
}

.flip-card__inner {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  transition: transform 0.45s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.flip-card.is-flipped .flip-card__inner {
  transform: rotateY(180deg);
}

.flip-card__face {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  overflow: hidden;
  border-radius: calc(var(--card-w) * 0.136);
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  box-shadow:
    0 calc(var(--card-w) * 0.015) 0 rgba(102, 80, 48, 0.22),
    0 calc(var(--card-w) * 0.07) calc(var(--card-w) * 0.12) rgba(53, 66, 35, 0.11);
}

.flip-card__face--front {
  padding: calc(var(--card-w) * 0.053) calc(var(--card-w) * 0.053) calc(var(--card-w) * 0.06);
  border: 1px solid #d4c9ae;
  background: #fffaf0;
  transform: rotateY(180deg);
}

.flip-card__art {
  display: grid;
  place-items: center;
  flex: none;
  width: 100%;
  height: calc(var(--card-w) * 0.78);
  padding: calc(var(--card-w) * 0.04);
  border-radius: calc(var(--card-w) * 0.09);
  background:
    radial-gradient(circle at 72% 20%, rgba(255, 255, 255, 0.8), transparent 35%),
    var(--tint, #e8e8d9);
  overflow: hidden;
}

.flip-card__art :deep(.card-glyph) {
  width: calc(var(--card-w) * 0.69);
  height: calc(var(--card-w) * 0.69);
}

.flip-card__name {
  margin-top: calc(var(--card-w) * 0.04);
  color: #34412e;
  font-family: var(--font-display);
  font-size: calc(var(--card-w) * 0.167);
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: 0.08em;
  white-space: nowrap;
}

.flip-card__face--back {
  justify-content: center;
  border: 1px solid #3f6145;
  background:
    radial-gradient(circle at 25% 18%, rgba(255, 255, 255, 0.17), transparent 32%),
    linear-gradient(145deg, #5e8262 0%, #45694d 100%);
  box-shadow:
    0 calc(var(--card-w) * 0.015) 0 #35533b,
    0 calc(var(--card-w) * 0.07) calc(var(--card-w) * 0.12) rgba(53, 66, 35, 0.15);
}

.flip-card__face--back::before {
  content: '';
  position: absolute;
  inset: calc(var(--card-w) * 0.075);
  border: 1px solid rgba(255, 248, 227, 0.3);
  border-radius: calc(var(--card-w) * 0.09);
}

.tone-villager { --tint: #dcebd3; }
.tone-child { --tint: #fae1d8; }
.tone-potato { --tint: #f7e8bb; }
.tone-bakedPotato { --tint: #f7dfad; }
.tone-land { --tint: #efdfc6; }
.tone-house { --tint: #f6dace; }
.tone-campfire { --tint: #fee7ca; }
.tone-merchant { --tint: #dce8ec; }
.tone-tree { --tint: #d4e7c9; }
.tone-wood { --tint: #eed9bb; }

.win-backdrop {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: grid;
  place-items: center;
  padding: 24px;
  background: rgba(35, 48, 31, 0.48);
  backdrop-filter: blur(5px);
  -webkit-backdrop-filter: blur(5px);
  animation: fkp-fade-in 0.22s ease both;
}

.win-dialog {
  width: min(380px, 100%);
  padding: 36px 28px 28px;
  border: 1px solid rgba(255, 255, 255, 0.6);
  border-radius: 28px;
  background: radial-gradient(circle at 50% 0%, #fffdf5, #fff8e8 70%);
  box-shadow:
    0 24px 60px rgba(38, 55, 33, 0.25),
    0 3px 0 rgba(124, 111, 82, 0.18);
  text-align: center;
  animation: fkp-win-pop 0.3s cubic-bezier(0.2, 0.9, 0.3, 1.15) both;
}

.win-dialog h2 {
  margin: 0 0 24px;
  color: #334a31;
  font-family: var(--font-display);
  font-size: clamp(30px, 5vw, 38px);
  font-weight: 700;
  letter-spacing: 0.1em;
}

.win-summary {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px 16px;
  margin: -10px 0 24px;
  color: #7d8870;
  font-size: 13px;
}

.win-summary strong {
  margin-left: 2px;
  color: #3d5137;
  font-family: var(--font-display);
  font-size: 18px;
  font-weight: 700;
}

.win-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
}

@keyframes fkp-fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes fkp-win-pop {
  from {
    opacity: 0;
    transform: translateY(12px) scale(0.96);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .flip-card,
  .flip-card__inner,
  .back-btn {
    transition: none;
  }

  .win-backdrop,
  .win-dialog {
    animation: none;
  }
}
</style>
