<script setup lang="ts">
import { toasts } from '../game/toast'
</script>

<template>
  <Teleport to="body">
    <div class="toast-stack" aria-live="polite" aria-atomic="false">
      <TransitionGroup name="toast">
        <div
          v-for="item in toasts"
          :key="item.id"
          class="toast-item"
          :class="`toast-item--${item.tone}`"
        >
          <span class="toast-mark" aria-hidden="true"></span>
          <span>{{ item.message }}</span>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.toast-stack {
  position: fixed;
  top: 18px;
  left: 50%;
  z-index: 300;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 7px;
  width: min(92vw, 560px);
  pointer-events: none;
  transform: translateX(-50%);
}

.toast-item {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  max-width: 100%;
  padding: 8px 16px 8px 12px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 999px;
  background: rgba(45, 61, 38, 0.95);
  color: #fffbe9;
  font-size: 12px;
  line-height: 1.5;
  letter-spacing: 0.02em;
  box-shadow: 0 10px 24px rgba(34, 48, 26, 0.2);
}

.toast-mark {
  display: block;
  width: 7px;
  height: 7px;
  flex: none;
  border-radius: 50%;
  background: #e9c66a;
  box-shadow: 0 0 0 3px rgba(233, 198, 106, 0.2);
}

.toast-item--good .toast-mark {
  background: #aadb94;
  box-shadow: 0 0 0 3px rgba(170, 219, 148, 0.2);
}

.toast-item--warn {
  background: rgba(108, 66, 45, 0.96);
}

.toast-item--warn .toast-mark {
  background: #ffca91;
  box-shadow: 0 0 0 3px rgba(255, 202, 145, 0.2);
}

.toast-item--gold {
  background: rgba(99, 72, 36, 0.96);
  color: #fff3c9;
}

.toast-item--gold .toast-mark {
  background: #ffd66e;
  box-shadow: 0 0 0 3px rgba(255, 214, 110, 0.2);
}

.toast-enter-active,
.toast-leave-active {
  transition:
    opacity 0.24s ease,
    transform 0.24s cubic-bezier(0.2, 0.8, 0.3, 1);
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.96);
}

.toast-move {
  transition: transform 0.24s ease;
}
</style>
