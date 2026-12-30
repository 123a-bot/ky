<script setup lang="ts">
defineProps<{
  title: string
}>()

const emit = defineEmits<{
  (event: 'home'): void
}>()
</script>

<template>
  <main class="auth-page">
    <button class="auth-back" type="button" aria-label="返回游戏地图" @click="emit('home')">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M19 12H5m6-6-6 6 6 6" />
      </svg>
    </button>

    <section class="auth-card">
      <h1>{{ title }}</h1>
      <slot />
    </section>
  </main>
</template>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 76px 16px 32px;
  background: #f6f0e1;
  color: #33412d;
}

.auth-back {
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

.auth-back:hover {
  background: #fffbf0;
  transform: translateY(-1px);
}

.auth-back svg {
  width: 17px;
  height: 17px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.auth-card {
  width: min(100%, 392px);
  padding: 34px 32px 30px;
  border: 1px solid rgba(125, 132, 101, 0.22);
  border-radius: 28px;
  background: radial-gradient(circle at 50% 0%, #fffdf6, #fbf6e9 70%);
  box-shadow:
    0 2px 0 rgba(191, 176, 143, 0.45),
    0 24px 48px rgba(65, 78, 44, 0.12);
}

.auth-card h1 {
  margin: 0;
  color: #374b33;
  font-family: var(--font-display);
  font-size: 32px;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: 0.14em;
  text-align: center;
}

@media (max-width: 420px) {
  .auth-card {
    padding: 30px 22px 26px;
    border-radius: 24px;
  }

  .auth-card h1 {
    font-size: 28px;
  }
}
</style>

<style>
.auth-form {
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin-top: 22px;
}

.auth-field {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.auth-field span {
  color: #68745e;
  font-size: 13px;
  letter-spacing: 0.05em;
}

.auth-field input {
  box-sizing: border-box;
  width: 100%;
  height: 46px;
  padding: 0 14px;
  border: 1px solid #d7d0bb;
  border-radius: 14px;
  background: #fffdf7;
  color: #34412e;
  font-family: var(--font-body);
  font-size: 15px;
  line-height: 1.4;
  outline: none;
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease;
}

.auth-field input::placeholder {
  color: #a7ad9c;
}

.auth-field input:focus {
  border-color: #7b9f78;
  box-shadow: 0 0 0 3px rgba(111, 148, 92, 0.16);
}

.auth-error {
  min-height: 20px;
  margin: -3px 0 0;
  color: #b25e4d;
  font-size: 13px;
  line-height: 1.45;
}

.auth-submit {
  width: 100%;
  min-height: 46px;
  padding: 10px 20px;
  font-size: 15px;
  letter-spacing: 0.08em;
}

.auth-switch {
  margin: 18px 0 0;
  color: #7a8470;
  font-size: 13px;
  text-align: center;
}

.auth-switch button {
  padding: 3px 4px;
  border: 0;
  background: none;
  color: #466b4d;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.auth-switch button:hover {
  color: #2f5138;
}
</style>
