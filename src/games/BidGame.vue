<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{ (event: 'back'): void }>()

const WIN_SCORE = 5
const RANKS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

function createDeck(): number[] {
  const deck: number[] = []
  for (let i = 0; i < 4; i += 1) deck.push(...RANKS)
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    const temp = deck[i]!
    deck[i] = deck[j]!
    deck[j] = temp
  }
  return deck
}

const deck = ref<number[]>(createDeck())
const playerCard = ref<number | null>(null)
const computerCard = ref<number | null>(null)
const playerScore = ref(0)
const computerScore = ref(0)
const message = ref('')
const finished = ref(false)

function draw(): number {
  if (deck.value.length === 0) deck.value = createDeck()
  return deck.value.pop()!
}

function deal(): void {
  if (finished.value) return

  const player = draw()
  const computer = draw()

  playerCard.value = player
  computerCard.value = computer

  if (player > computer) {
    playerScore.value += 1
    message.value = '你大！'
  } else if (player < computer) {
    computerScore.value += 1
    message.value = '电脑大'
  } else {
    message.value = '平局'
  }

  if (playerScore.value >= WIN_SCORE || computerScore.value >= WIN_SCORE) {
    finished.value = true
  }
}

function restart(): void {
  deck.value = createDeck()
  playerCard.value = null
  computerCard.value = null
  playerScore.value = 0
  computerScore.value = 0
  message.value = ''
  finished.value = false
}
</script>

<template>
  <main class="bid-game">
    <button class="back-btn" type="button" aria-label="返回地图" @click="emit('back')">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M19 12H5m6-6-6 6 6 6" />
      </svg>
    </button>

    <div class="score-pill" aria-label="比分">
      <span>你</span>
      <b>{{ playerScore }}</b>
      <i>:</i>
      <b>{{ computerScore }}</b>
      <span>电脑</span>
    </div>

    <section class="arena" aria-label="比大小">
      <div class="bid-card">
        <div v-if="playerCard !== null" class="bid-card__art bid-card__art--you">
          <span class="bid-card__number">{{ playerCard }}</span>
        </div>
        <div v-else class="bid-card__art bid-card__back" aria-hidden="true"></div>
        <div class="bid-card__name">你</div>
      </div>

      <div class="bid-card">
        <div v-if="computerCard !== null" class="bid-card__art bid-card__art--computer">
          <span class="bid-card__number">{{ computerCard }}</span>
        </div>
        <div v-else class="bid-card__art bid-card__back" aria-hidden="true"></div>
        <div class="bid-card__name">电脑</div>
      </div>
    </section>

    <p class="result">{{ message }}</p>

    <button class="btn btn-primary deal-btn" type="button" :disabled="finished" @click="deal">
      比一张
    </button>

    <div v-if="finished" class="win-backdrop">
      <section class="win-dialog" role="dialog" aria-modal="true" aria-labelledby="bid-win-title">
        <h2 id="bid-win-title">{{ playerScore > computerScore ? '你赢了' : '电脑赢了' }}</h2>
        <div class="win-actions">
          <button class="btn btn-primary" type="button" @click="restart">再来一局</button>
          <button class="btn btn-secondary" type="button" @click="emit('back')">返回地图</button>
        </div>
      </section>
    </div>
  </main>
</template>

<style scoped>
.bid-game {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: clamp(16px, 3vh, 26px);
  padding: 76px 16px 30px;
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

.score-pill {
  position: fixed;
  top: 18px;
  left: 50%;
  transform: translateX(-50%);
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 40px;
  padding: 0 16px;
  border: 1px solid rgba(107, 116, 88, 0.25);
  border-radius: 999px;
  background: rgba(255, 250, 238, 0.82);
  color: #6b755e;
  box-shadow: 0 2px 0 rgba(166, 155, 125, 0.25);
  font-size: 13px;
  white-space: nowrap;
  pointer-events: none;
}

.score-pill b {
  color: #334a31;
  font-family: var(--font-display);
  font-size: 20px;
  font-weight: 700;
  line-height: 1;
}

.score-pill i {
  padding: 0 2px;
  color: #9da68c;
  font-style: normal;
}

.arena {
  --card-w: clamp(96px, 29vw, 132px);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: clamp(16px, 4.5vw, 34px);
}

.bid-card {
  width: var(--card-w);
  aspect-ratio: 132 / 158;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: calc(var(--card-w) * 0.053) calc(var(--card-w) * 0.053) calc(var(--card-w) * 0.06);
  border: 1px solid #d4c9ae;
  border-radius: calc(var(--card-w) * 0.136);
  background: #fffaf0;
  box-shadow:
    0 calc(var(--card-w) * 0.015) 0 rgba(102, 80, 48, 0.22),
    0 calc(var(--card-w) * 0.07) calc(var(--card-w) * 0.12) rgba(53, 66, 35, 0.11);
}

.bid-card__art {
  position: relative;
  display: grid;
  place-items: center;
  width: 100%;
  height: calc(var(--card-w) * 0.78);
  padding: calc(var(--card-w) * 0.04);
  border-radius: calc(var(--card-w) * 0.09);
  overflow: hidden;
}

.bid-card__art--you {
  background:
    radial-gradient(circle at 72% 20%, rgba(255, 255, 255, 0.8), transparent 35%),
    #dcebd3;
}

.bid-card__art--computer {
  background:
    radial-gradient(circle at 72% 20%, rgba(255, 255, 255, 0.8), transparent 35%),
    #fae1d8;
}

.bid-card__back {
  border: 1px solid #3f6145;
  background:
    radial-gradient(circle at 25% 18%, rgba(255, 255, 255, 0.17), transparent 32%),
    linear-gradient(145deg, #5e8262 0%, #45694d 100%);
}

.bid-card__back::before {
  content: '';
  position: absolute;
  inset: calc(var(--card-w) * 0.075);
  border: 1px solid rgba(255, 248, 227, 0.3);
  border-radius: calc(var(--card-w) * 0.09);
}

.bid-card__number {
  color: #34412e;
  font-family: var(--font-display);
  font-size: calc(var(--card-w) * 0.46);
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.04em;
}

.bid-card__name {
  margin-top: calc(var(--card-w) * 0.04);
  color: #34412e;
  font-family: var(--font-display);
  font-size: calc(var(--card-w) * 0.167);
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: 0.08em;
  white-space: nowrap;
}

.result {
  min-height: 28px;
  margin: 0;
  color: #61705a;
  font-family: var(--font-display);
  font-size: clamp(18px, 2.4vw, 22px);
  line-height: 1.3;
  letter-spacing: 0.08em;
}

.deal-btn {
  min-width: 136px;
  min-height: 46px;
  padding: 10px 26px;
  font-size: 15px;
  letter-spacing: 0.06em;
}

.deal-btn:disabled {
  opacity: 0.45;
  cursor: default;
  transform: none;
}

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
  animation: bid-fade-in 0.22s ease both;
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
  animation: bid-win-pop 0.3s cubic-bezier(0.2, 0.9, 0.3, 1.15) both;
}

.win-dialog h2 {
  margin: 0 0 24px;
  color: #334a31;
  font-family: var(--font-display);
  font-size: clamp(30px, 5vw, 38px);
  font-weight: 700;
  letter-spacing: 0.1em;
}

.win-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
}

@keyframes bid-fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes bid-win-pop {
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
  .back-btn {
    transition: none;
  }

  .win-backdrop,
  .win-dialog {
    animation: none;
  }
}
</style>
