import { ref } from 'vue'

export type ToastTone = 'info' | 'good' | 'warn' | 'gold'

export interface ToastItem {
  id: number
  message: string
  tone: ToastTone
}

export const toasts = ref<ToastItem[]>([])

let sequence = 0
const timers = new Map<number, number>()

export function toast(message: string, tone: ToastTone = 'info', duration = 2600): void {
  const id = ++sequence
  toasts.value.push({ id, message, tone })

  while (toasts.value.length > 2) {
    const oldest = toasts.value.shift()
    if (oldest) clearTimer(oldest.id)
  }

  const timer = window.setTimeout(() => dismissToast(id), duration)
  timers.set(id, timer)
}

export function dismissToast(id: number): void {
  clearTimer(id)
  toasts.value = toasts.value.filter((item) => item.id !== id)
}

function clearTimer(id: number): void {
  const timer = timers.get(id)
  if (timer !== undefined) {
    window.clearTimeout(timer)
    timers.delete(id)
  }
}

export function clearToasts(): void {
  for (const item of toasts.value) clearTimer(item.id)
  toasts.value = []
}
