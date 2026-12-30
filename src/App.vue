<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { currentUser, logoutAccount } from './auth'
import { GAMES } from './hub/games'
import GameMap from './hub/GameMap.vue'
import LoginPage from './pages/LoginPage.vue'
import RegisterPage from './pages/RegisterPage.vue'

type AuthPage = 'login' | 'register'

function authPageFromHash(): AuthPage | null {
  if (window.location.hash === '#/login') return 'login'
  if (window.location.hash === '#/register') return 'register'
  return null
}

const currentGameId = ref<string | null>(null)
const authPage = ref<AuthPage | null>(authPageFromHash())

const currentGame = computed(
  () => GAMES.find((game) => game.id === currentGameId.value) ?? null,
)

function setHash(hash: string): void {
  if (window.location.hash !== hash) window.history.pushState(null, '', hash)
}

function openAuth(page: AuthPage): void {
  currentGameId.value = null
  authPage.value = page
  setHash(`#/${page}`)
}

function closeAuth(): void {
  authPage.value = null
  setHash('#/')
}

function enterGame(gameId: string): void {
  if (!currentUser.value || !GAMES.some((game) => game.id === gameId)) return
  authPage.value = null
  currentGameId.value = gameId
}

function backToMap(): void {
  currentGameId.value = null
  authPage.value = null
  setHash('#/')
}

function handleLogout(): void {
  logoutAccount()
  currentGameId.value = null
  authPage.value = 'login'
  setHash('#/login')
}

function syncFromHash(): void {
  currentGameId.value = null
  if (currentUser.value) {
    authPage.value = null
    if (window.location.hash !== '#/' && window.location.hash !== '') {
      window.history.replaceState(null, '', '#/')
    }
    return
  }

  authPage.value = authPageFromHash() ?? 'login'
  if (window.location.hash !== '#/login' && window.location.hash !== '#/register') {
    window.history.replaceState(null, '', '#/login')
  }
}

onMounted(() => {
  window.addEventListener('hashchange', syncFromHash)
  syncFromHash()
})

onBeforeUnmount(() => window.removeEventListener('hashchange', syncFromHash))
</script>

<template>
  <LoginPage
    v-if="!currentUser && authPage !== 'register'"
    @success="closeAuth"
    @register="openAuth('register')"
  />
  <RegisterPage
    v-else-if="!currentUser"
    @success="closeAuth"
    @login="openAuth('login')"
  />
  <GameMap
    v-else-if="!currentGame"
    :user="currentUser"
    @enter="enterGame"
    @logout="handleLogout"
  />
  <component
    :is="currentGame.component"
    v-else-if="currentGame"
    :key="currentGame.id"
    @back="backToMap"
  />
</template>
