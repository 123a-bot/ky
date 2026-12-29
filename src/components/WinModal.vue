<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { formatTime, game } from '../game/village'
import CardGlyph from './CardGlyph.vue'

const emit = defineEmits<{
  (event: 'restart'): void
  (event: 'continue'): void
}>()

const primaryButton = ref<HTMLButtonElement | null>(null)

const elapsed = computed(() => {
  if (game.startedAt === null || game.finishedAt === null) return 0
  return Math.max(0, game.finishedAt - game.startedAt)
})

const colors = ['#e8a24b', '#83a26c', '#e7c45a', '#d77d69', '#8fb2b6', '#f4d994']

const confetti = Array.from({ length: 30 }, (_, index) => ({
  left: (index * 37 + 11) % 100,
  delay: ((index * 13) % 24) / 10,
  duration: 3 + ((index * 7) % 17) / 10,
  drift: ((index * 19) % 48) - 24,
  turn: (index * 47) % 360,
  color: colors[index % colors.length] ?? '#e8a24b',
  round: index % 3 === 0,
  width: 5 + (index % 4) * 1.5,
}))

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.stopPropagation()
    emit('continue')
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  void nextTick(() => primaryButton.value?.focus())
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <Teleport to="body">
    <div class="modal-backdrop win-backdrop" role="presentation" @click.self="emit('continue')">
      <div class="confetti-field" aria-hidden="true">
        <i
          v-for="(piece, index) in confetti"
          :key="index"
          class="confetti-piece"
          :class="{ 'is-round': piece.round }"
          :style="{
            left: `${piece.left}%`,
            width: `${piece.width}px`,
            height: `${piece.round ? piece.width : piece.width * 1.8}px`,
            background: piece.color,
            animationDelay: `${piece.delay}s`,
            animationDuration: `${piece.duration}s`,
            '--drift': `${piece.drift}px`,
            '--turn': `${piece.turn}deg`,
          }"
        ></i>
      </div>

      <section
        class="dialog win-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="win-title"
      >
        <div class="win-crest" aria-hidden="true">
          <span class="crest-ribbon crest-ribbon--left"></span>
          <span class="crest-ribbon crest-ribbon--right"></span>
          <span class="crest-medal">
            <CardGlyph type="house" />
          </span>
        </div>

        <h2 id="win-title">恭喜通关</h2>

        <div class="win-stats">
          <div class="win-stat win-stat--time">
            <span class="win-stat-label">通关用时</span>
            <strong>{{ formatTime(elapsed) }}</strong>
            <em v-if="game.newRecord" class="record-badge">新纪录</em>
          </div>
          <div class="win-stat">
            <span class="win-stat-label">收获土豆</span>
            <strong>{{ game.stats.harvests }}<small> 次</small></strong>
          </div>
          <div class="win-stat">
            <span class="win-stat-label">烤土豆</span>
            <strong>{{ game.stats.bakes }}<small> 个</small></strong>
          </div>
          <div class="win-stat">
            <span class="win-stat-label">迎来新成员</span>
            <strong>{{ game.stats.births }}<small> 位</small></strong>
          </div>
        </div>

        <p class="win-best">
          <template v-if="game.bestTimeMs !== null">
            最佳用时 <strong>{{ formatTime(game.bestTimeMs) }}</strong>
          </template>
        </p>

        <footer class="win-footer">
          <button class="btn btn-secondary" type="button" @click="emit('continue')">
            再逛一会儿
          </button>
          <button
            ref="primaryButton"
            class="btn btn-primary"
            type="button"
            @click="emit('restart')"
          >
            再开一局
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v4.5h4.5" />
            </svg>
          </button>
        </footer>
      </section>
    </div>
  </Teleport>
</template>

<style scoped>
.win-backdrop {
  overflow: hidden;
  background:
    radial-gradient(circle at 50% 45%, rgba(255, 233, 164, 0.22), transparent 42%),
    rgba(35, 49, 31, 0.62);
}

.confetti-field {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

.confetti-piece {
  position: absolute;
  top: -24px;
  display: block;
  border-radius: 2px;
  opacity: 0.85;
  animation-name: confetti-fall;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
}

.confetti-piece.is-round {
  border-radius: 50%;
}

@keyframes confetti-fall {
  0% {
    transform: translate3d(0, -5vh, 0) rotate(0deg);
    opacity: 0;
  }
  10% {
    opacity: 0.9;
  }
  100% {
    transform: translate3d(var(--drift), 110vh, 0) rotate(var(--turn));
    opacity: 0.8;
  }
}

.win-dialog {
  position: relative;
  width: min(580px, 100%);
  padding: 44px clamp(20px, 4vw, 40px) 30px;
  text-align: center;
  background:
    radial-gradient(circle at 50% 0%, rgba(255, 225, 146, 0.62), transparent 39%),
    #fffaf0;
}

.win-crest {
  position: relative;
  display: grid;
  place-items: center;
  width: 106px;
  height: 86px;
  margin: 0 auto 6px;
}

.crest-medal {
  position: relative;
  z-index: 2;
  display: grid;
  place-items: center;
  width: 82px;
  height: 82px;
  border: 3px solid #fff3c9;
  border-radius: 50%;
  background: #557b58;
  box-shadow:
    0 0 0 2px #d9ad51,
    0 5px 0 #36573c;
}

.crest-medal :deep(.card-glyph) {
  width: 56px;
  height: 56px;
}

.crest-ribbon {
  position: absolute;
  bottom: 3px;
  width: 26px;
  height: 42px;
  border-radius: 3px;
  background: #d6884a;
  z-index: 1;
}

.crest-ribbon--left {
  left: 20px;
  transform: rotate(16deg);
}

.crest-ribbon--right {
  right: 20px;
  transform: rotate(-16deg);
}

.win-dialog h2 {
  margin: 6px 0 0;
  color: #334a31;
  font-family: var(--font-display);
  font-size: clamp(30px, 5vw, 39px);
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: 0.06em;
}

.win-stats {
  display: grid;
  grid-template-columns: 1.25fr 1fr 1fr 1fr;
  gap: 8px;
  margin-top: 22px;
}

.win-stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 76px;
  padding: 10px 5px;
  border: 1px solid rgba(141, 131, 97, 0.16);
  border-radius: 15px;
  background: rgba(246, 240, 219, 0.64);
}

.win-stat strong {
  margin-top: 3px;
  color: #40573b;
  font-family: var(--font-display);
  font-size: 24px;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
}

.win-stat small {
  font-family: var(--font-body);
  font-size: 10px;
  font-weight: 400;
  color: #8d917d;
}

.win-stat-label {
  color: #93927e;
  font-size: 10px;
}

.win-stat--time strong {
  color: #95651f;
}

.record-badge {
  margin-top: 3px;
  padding: 1px 7px;
  border-radius: 999px;
  background: #eabf5f;
  color: #5b431f;
  font-size: 9px;
  font-style: normal;
  font-weight: 700;
}

.win-best {
  min-height: 18px;
  margin: 12px 0 0;
  color: #92917d;
  font-size: 11px;
}

.win-best strong {
  color: #8a5b20;
}

.win-footer {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-top: 20px;
}

.win-footer .btn-primary svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

@media (max-width: 560px) {
  .win-stats {
    grid-template-columns: 1fr 1fr;
  }

  .win-footer {
    flex-direction: column-reverse;
  }

  .win-footer .btn {
    width: 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .confetti-piece {
    display: none;
  }
}
</style>
