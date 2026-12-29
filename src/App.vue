<script setup lang="ts">
import { computed, ref } from 'vue'
import { GAMES } from './hub/games'
import GameMap from './hub/GameMap.vue'

const currentGameId = ref<string | null>(null)

const currentGame = computed(
  () => GAMES.find((game) => game.id === currentGameId.value) ?? null,
)

function enterGame(gameId: string): void {
  if (GAMES.some((game) => game.id === gameId)) currentGameId.value = gameId
}

function backToMap(): void {
  currentGameId.value = null
}
</script>

<template>
  <GameMap v-if="!currentGame" @enter="enterGame" />
  <component
    :is="currentGame.component"
    v-else
    :key="currentGame.id"
    @back="backToMap"
  />
</template>
