<script setup lang="ts">
import { GAMES } from './games'

const emit = defineEmits<{
  (event: 'enter', gameId: string): void
}>()
</script>

<template>
  <div class="hub-shell">
    <div class="hub-container">
      <main class="world-map" aria-label="游戏地图">
        <div class="game-tiles">
          <button
            v-for="game in GAMES"
            :key="game.id"
            class="game-tile"
            type="button"
            @click="emit('enter', game.id)"
          >
            {{ game.name }}
          </button>
        </div>
      </main>
    </div>
  </div>
</template>

<style scoped>
.hub-shell {
  position: relative;
  min-height: 100vh;
  overflow: hidden;
  padding-bottom: 30px;
  background: #f6f0e1;
}

.hub-container {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 1440px;
  margin: 0 auto;
  padding: 18px 28px 0;
}

.world-map {
  position: relative;
  width: 100%;
  height: clamp(440px, calc(100vh - 52px), 800px);
  height: clamp(440px, calc(100svh - 52px), 800px);
  padding: clamp(26px, 3.8vw, 52px);
  overflow: auto;
  border: 1.5px solid rgba(101, 128, 84, 0.32);
  border-radius: 36px;
  background: #e6eed6;
  box-shadow:
    0 24px 48px rgba(58, 78, 42, 0.15),
    inset 0 1px 0 rgba(255, 255, 255, 0.72);
}

.game-tiles {
  position: relative;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  align-content: flex-start;
  gap: clamp(14px, 1.8vw, 22px);
}

.game-tile {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: clamp(190px, 20vw, 260px);
  min-height: clamp(76px, 7.4vw, 100px);
  padding: 16px 30px;
  border: 1px solid rgba(127, 124, 94, 0.3);
  border-radius: 22px;
  background:
    linear-gradient(135deg, rgba(255, 255, 255, 0.6), transparent 48%),
    #fffaf0;
  color: #354731;
  font-family: var(--font-display);
  font-size: clamp(26px, 2.7vw, 35px);
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: 0.08em;
  white-space: nowrap;
  box-shadow:
    0 4px 0 #d6c9a7,
    0 16px 28px rgba(53, 70, 37, 0.18);
  cursor: pointer;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.game-tile:hover {
  transform: translateY(-4px) rotate(-1deg);
  box-shadow:
    0 7px 0 #d6c9a7,
    0 22px 30px rgba(53, 70, 37, 0.22);
}

.game-tile:active {
  transform: translateY(1px);
  box-shadow:
    0 2px 0 #d6c9a7,
    0 10px 20px rgba(53, 70, 37, 0.18);
}

@media (max-width: 760px) {
  .hub-container {
    padding: 14px 14px 0;
  }

  .world-map {
    height: clamp(420px, calc(100svh - 52px), 800px);
    padding: 22px;
    border-radius: 26px;
  }

  .hub-shell {
    padding-bottom: 16px;
  }

  .game-tile {
    min-width: 168px;
    min-height: 68px;
    padding: 12px 22px;
    border-radius: 18px;
    font-size: 25px;
  }
}
</style>
