<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { CSSProperties } from 'vue'
import { CARD_DEFS, CHILD_GROW_MS } from '../game/content'
import { toast } from '../game/toast'
import type { CardGroup, CardInstance, CardType, RecipeDef } from '../game/types'
import {
  BOARD_H,
  BOARD_W,
  CARD_H,
  CARD_W,
  MIN_BOARD_SCALE,
  clampGroupPosition,
  detachTopCard,
  game,
  getRecipeOfJob,
  mergeGroups,
  previewMerge,
} from '../game/village'
import GameCard from './GameCard.vue'

const emit = defineEmits<{
  (event: 'open-shop'): void
}>()

const viewportEl = ref<HTMLElement | null>(null)
const canvasEl = ref<HTMLElement | null>(null)
const scale = ref(0.9)
const MOBILE_MIN_BOARD_SCALE = 0.66

interface DragState {
  groupId: string
  pointerId: number
  startClientX: number
  startClientY: number
  grabX: number
  grabY: number
  originX: number
  originY: number
  moved: boolean
  hoverId: string | null
  hoverOk: boolean
  /** 如果这次拖的是从牌堆顶上抽出来的牌，这里记着原来那叠牌的 id */
  detachedFrom: string | null
  moveWhole: boolean
}

const drag = ref<DragState | null>(null)
const selectedId = ref<string | null>(null)
const pulseId = ref<string | null>(null)

let pulseTimer: ReturnType<typeof setTimeout> | undefined

function updateScale(): void {
  const el = viewportEl.value
  if (!el) return
  // 窄屏（侧栏排到地图下方）时保持卡牌可读；宽屏（侧栏在地图右边）让桌面缩进剩余宽度
  const minScale = window.innerWidth <= 840 ? MOBILE_MIN_BOARD_SCALE : MIN_BOARD_SCALE
  scale.value = Math.max(minScale, el.clientWidth / BOARD_W)
}

let resizeObserver: ResizeObserver | null = null

onMounted(() => {
  updateScale()
  if (viewportEl.value) {
    resizeObserver = new ResizeObserver(updateScale)
    resizeObserver.observe(viewportEl.value)
  }
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  removeDragListeners()
  if (pulseTimer !== undefined) clearTimeout(pulseTimer)
})

watch(
  () => game.runId,
  () => {
    removeDragListeners()
    drag.value = null
    selectedId.value = null
    if (pulseTimer !== undefined) clearTimeout(pulseTimer)
    pulseId.value = null
  },
)

/* ----------------------------- 展示辅助 ----------------------------- */

function cardStyle(index: number, count: number): CSSProperties {
  const depth = count - 1 - index
  return {
    transform: `translate(${-depth * 7}px, ${-depth * 7}px) rotate(${-depth * 1.3}deg)`,
    zIndex: index + 1,
  }
}

function rosterOf(group: CardGroup): string[] {
  const counts: Partial<Record<CardType, number>> = {}
  for (const card of group.cards) counts[card.type] = (counts[card.type] ?? 0) + 1
  return Object.entries(counts).map(([type, count]) => {
    const name = CARD_DEFS[type as CardType].name
    return (count ?? 1) > 1 ? `${name} ×${count}` : name
  })
}

function isMerchant(group: CardGroup): boolean {
  return group.cards.some((card) => card.type === 'merchant')
}

function groupClasses(group: CardGroup): Record<string, boolean> {
  const state = drag.value
  const hovered = state?.moved === true && state.hoverId === group.id
  return {
    'is-dragging': state?.groupId === group.id && state.moved,
    'is-pressed': state?.groupId === group.id && !state.moved,
    'is-pulsing': pulseId.value === group.id,
    'is-selected': selectedId.value === group.id,
    'is-locked': group.job !== null,
    'is-merchant': isMerchant(group),
    'is-drop-ok': hovered && state.hoverOk,
    'is-drop-blocked': hovered && !state.hoverOk,
  }
}

function groupZ(group: CardGroup): number {
  const state = drag.value
  if (state?.groupId === group.id && state.moved) return 600
  if (state?.hoverId === group.id) return 500
  return 1
}

function jobOf(group: CardGroup): RecipeDef | null {
  return group.job ? getRecipeOfJob(group.job) : null
}

function jobPercent(group: CardGroup): number {
  const job = group.job
  if (!job) return 100
  const span = job.endsAt - job.startedAt
  if (span <= 0) return 100
  return Math.min(100, Math.max(0, ((game.now - job.startedAt) / span) * 100))
}

function jobSeconds(group: CardGroup): string {
  const job = group.job
  if (!job) return '0.0'
  return (Math.max(0, job.endsAt - game.now) / 1000).toFixed(1)
}

function growingCard(group: CardGroup): CardInstance | null {
  return group.cards.find((card) => card.type === 'child' && card.growsAt !== undefined) ?? null
}

function growPercent(group: CardGroup): number {
  const card = growingCard(group)
  if (!card || card.growsAt === undefined) return 0
  const start = card.growsAt - CHILD_GROW_MS
  return Math.min(100, Math.max(0, ((game.now - start) / CHILD_GROW_MS) * 100))
}

function growSeconds(group: CardGroup): string {
  const card = growingCard(group)
  if (!card || card.growsAt === undefined) return '0.0'
  return (Math.max(0, card.growsAt - game.now) / 1000).toFixed(1)
}

/* ----------------------------- 拖拽逻辑 ----------------------------- */

function toLogical(clientX: number, clientY: number): { x: number; y: number } {
  const canvas = canvasEl.value
  if (!canvas) return { x: 0, y: 0 }
  const rect = canvas.getBoundingClientRect()
  return {
    x: (clientX - rect.left) / scale.value,
    y: (clientY - rect.top) / scale.value,
  }
}

function overlapArea(a: CardGroup, b: CardGroup): number {
  const width = Math.min(a.x + CARD_W, b.x + CARD_W) - Math.max(a.x, b.x)
  const height = Math.min(a.y + CARD_H, b.y + CARD_H) - Math.max(a.y, b.y)
  return width > 0 && height > 0 ? width * height : 0
}

function findDropTarget(dragged: CardGroup): CardGroup | null {
  let best: CardGroup | null = null
  let bestArea = 0
  for (const group of game.groups) {
    if (group.id === dragged.id) continue
    const area = overlapArea(dragged, group)
    if (area > bestArea) {
      bestArea = area
      best = group
    }
  }
  return bestArea >= CARD_W * CARD_H * 0.16 ? best : null
}

function removeDragListeners(): void {
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerup', onPointerUp)
  window.removeEventListener('pointercancel', onPointerCancel)
}

function endDrag(): void {
  removeDragListeners()
  drag.value = null
}

function pulseGroup(groupId: string): void {
  if (pulseTimer !== undefined) clearTimeout(pulseTimer)
  pulseId.value = groupId
  pulseTimer = setTimeout(() => {
    pulseId.value = null
    pulseTimer = undefined
  }, 220)
}

function onPointerDown(event: PointerEvent, group: CardGroup, moveWhole = false): void {
  if (event.pointerType === 'mouse' && event.button !== 0) return
  if (drag.value) return

  const point = toLogical(event.clientX, event.clientY)
  drag.value = {
    groupId: group.id,
    pointerId: event.pointerId,
    startClientX: event.clientX,
    startClientY: event.clientY,
    grabX: point.x - group.x,
    grabY: point.y - group.y,
    originX: group.x,
    originY: group.y,
    moved: false,
    hoverId: null,
    hoverOk: false,
    detachedFrom: null,
    moveWhole,
  }

  window.addEventListener('pointermove', onPointerMove)
  window.addEventListener('pointerup', onPointerUp)
  window.addEventListener('pointercancel', onPointerCancel)

  try {
    canvasEl.value?.setPointerCapture(event.pointerId)
  } catch {
    // 某些环境不支持 pointer capture，窗口级监听也能完成拖拽
  }

  event.preventDefault()
}

function onCardPointerDown(event: PointerEvent, group: CardGroup, index: number): void {
  onPointerDown(event, group, index < group.cards.length - 1)
}

function onRosterPointerDown(event: PointerEvent, group: CardGroup): void {
  onPointerDown(event, group, true)
}

function onPointerMove(event: PointerEvent): void {
  const state = drag.value
  if (!state || event.pointerId !== state.pointerId) return

  if (!state.moved) {
    const dx = event.clientX - state.startClientX
    const dy = event.clientY - state.startClientY
    if (Math.hypot(dx, dy) < 5) return
    state.moved = true
    selectedId.value = null

    const source = game.groups.find((item) => item.id === state.groupId)
    if (!source) return

    // 多张牌叠在一起时，拖走最上面那张就算拆开；如果正在计时，这一拖也会停掉本次配方
    if (!state.moveWhole && source.cards.length > 1) {
      const detachedId = detachTopCard(source.id)
      if (detachedId) {
        state.detachedFrom = source.id
        state.groupId = detachedId
      }
    }
  }

  const group = game.groups.find((item) => item.id === state.groupId)
  if (!group) return

  const point = toLogical(event.clientX, event.clientY)
  const pos = clampGroupPosition(point.x - state.grabX, point.y - state.grabY)
  group.x = pos.x
  group.y = pos.y

  const target = findDropTarget(group)
  state.hoverId = target?.id ?? null
  state.hoverOk = target ? previewMerge(group.id, target.id).ok : false
}

function onPointerUp(event: PointerEvent): void {
  const state = drag.value
  if (!state || event.pointerId !== state.pointerId) return

  const group = game.groups.find((item) => item.id === state.groupId)
  const targetId = state.hoverId
  const moved = state.moved

  endDrag()
  if (!group) return

  if (!moved) {
    handleTap(group)
    return
  }

  if (targetId) {
    const result = mergeGroups(group.id, targetId)
    if (result.ok) {
      pulseGroup(targetId)
    } else {
      undoDraggedCard(group, state)
      toast(result.message, 'warn')
    }
  }
}

function undoDraggedCard(group: CardGroup, state: DragState): void {
  if (state.detachedFrom) {
    const original = game.groups.find((item) => item.id === state.detachedFrom)
    if (original) {
      const back = mergeGroups(group.id, original.id)
      if (back.ok) return
    }
  }
  group.x = state.originX
  group.y = state.originY
}

function handleTap(group: CardGroup): void {
  // 点商人（或含商人的牌堆）打开商店；想往上面叠牌就用拖的
  if (isMerchant(group)) {
    emit('open-shop')
    return
  }

  const picked = game.groups.find((item) => item.id === selectedId.value)
  if (!picked) {
    if (!group.job) selectedId.value = group.id
    return
  }

  if (picked.id === group.id) {
    selectedId.value = null
    return
  }

  const result = mergeGroups(picked.id, group.id)
  if (result.ok) {
    pulseGroup(group.id)
    // 配方还没凑齐时，保持选中刚叠好的那一摞，方便继续点下一张牌
    // 正在烤的篝火还能继续收土豆，但它本身是忙着的，不保持选中
    selectedId.value = result.recipe || group.job ? null : group.id
  } else {
    toast(result.message, 'warn')
    selectedId.value = group.job ? null : group.id
  }
}

function onPointerCancel(event: PointerEvent): void {
  const state = drag.value
  if (!state || event.pointerId !== state.pointerId) return
  const group = game.groups.find((item) => item.id === state.groupId)
  if (group) undoDraggedCard(group, state)
  endDrag()
}

function onGroupKeydown(event: KeyboardEvent, group: CardGroup): void {
  if (!isMerchant(group)) return
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    emit('open-shop')
  }
}

</script>

<template>
  <section class="board-area" aria-label="小村桌面">
    <div
      ref="viewportEl"
      class="board-viewport"
      :style="{ height: `${BOARD_H * scale}px` }"
    >
      <div
        class="board-sizer"
        :style="{ width: `${BOARD_W * scale}px`, height: `${BOARD_H * scale}px` }"
      >
        <div ref="canvasEl" class="board-canvas" :style="{ transform: `scale(${scale})` }">
        <svg class="board-scenery" viewBox="0 0 1100 620" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="meadow-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#f1f5df" />
              <stop offset="0.56" stop-color="#e7efd0" />
              <stop offset="1" stop-color="#cfdfb3" />
            </linearGradient>
            <radialGradient id="meadow-sun" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stop-color="#ffeaa6" stop-opacity="0.85" />
              <stop offset="1" stop-color="#ffeaa6" stop-opacity="0" />
            </radialGradient>
          </defs>

          <rect width="1100" height="620" fill="url(#meadow-sky)" />
          <circle cx="955" cy="108" r="130" fill="url(#meadow-sun)" />
          <circle cx="955" cy="108" r="42" fill="#ffe59d" opacity="0.8" />

          <g fill="#fffdf4" opacity="0.75">
            <ellipse cx="245" cy="74" rx="58" ry="18" />
            <ellipse cx="290" cy="61" rx="36" ry="18" />
            <ellipse cx="203" cy="65" rx="30" ry="14" />
            <ellipse cx="660" cy="103" rx="42" ry="12" />
            <ellipse cx="693" cy="93" rx="26" ry="13" />
          </g>

          <path
            d="M0 463c130-53 264-55 407-14 148 42 280 90 430 47 103-30 176-36 263-18v142H0Z"
            fill="#c5d8a6"
            opacity="0.65"
          />
          <path
            d="M0 527c156-36 282 0 449 14 221 19 341-43 651-13v92H0Z"
            fill="#b0ca93"
            opacity="0.52"
          />
          <path
            d="M0 574c159-28 336 20 548 15 195-4 364-30 552-9v40H0Z"
            fill="#9dbb80"
            opacity="0.42"
          />
          <path
            d="M75 620c141-44 234-80 436-70 242 12 323-35 589-4"
            fill="none"
            stroke="#faf4d9"
            stroke-width="26"
            stroke-linecap="round"
            opacity="0.38"
          />

          <g fill="#fff9e8" opacity="0.8">
            <circle cx="78" cy="588" r="3" />
            <circle cx="106" cy="603" r="2" />
            <circle cx="694" cy="581" r="3" />
            <circle cx="726" cy="598" r="2" />
            <circle cx="1003" cy="572" r="3" />
            <circle cx="1030" cy="592" r="2" />
            <circle cx="468" cy="572" r="2.4" />
          </g>
          <g fill="none" stroke="#7e9d6b" stroke-width="2" stroke-linecap="round" opacity="0.45">
            <path d="M48 560c1-7 1-11 0-16M52 560c0-6 2-10 5-13" />
            <path d="M1018 556c1-7 1-11 0-16M1022 556c0-6 2-10 5-13" />
            <path d="M780 572c1-6 1-9 0-13M784 572c0-5 2-8 4-10" />
            <path d="M318 580c1-6 1-9 0-13M322 580c0-5 2-8 4-10" />
          </g>
        </svg>

        <div
          v-for="group in game.groups"
          :key="group.id"
          class="card-group"
          :class="groupClasses(group)"
          :style="{
            transform: `translate(${group.x}px, ${group.y}px)`,
            zIndex: groupZ(group),
          }"
          :role="isMerchant(group) ? 'button' : undefined"
          :tabindex="isMerchant(group) ? 0 : undefined"
          :aria-label="isMerchant(group) ? '打开商人的小摊' : undefined"
          @pointerdown="onPointerDown($event, group)"
          @keydown="onGroupKeydown($event, group)"
        >
          <div
            v-if="group.cards.length > 1"
            class="stack-roster"
            aria-hidden="true"
            title="拖动整叠牌"
            @pointerdown.stop="onRosterPointerDown($event, group)"
          >
            <span v-for="label in rosterOf(group)" :key="label" class="roster-chip">
              {{ label }}
            </span>
          </div>

          <GameCard
            v-for="(card, index) in group.cards"
            :key="card.id"
            :card="card"
            class="stacked-card"
            :style="cardStyle(index, group.cards.length)"
            @pointerdown.stop="onCardPointerDown($event, group, index)"
          />

          <div v-if="group.job" class="timer-tag" aria-hidden="true">
            <div class="timer-row">
              <span>{{ jobOf(group)?.jobLabel }}</span>
              <strong>{{ jobSeconds(group) }}s</strong>
            </div>
            <span class="timer-bar">
              <i :style="{ width: `${jobPercent(group)}%` }"></i>
            </span>
          </div>

          <div v-else-if="growingCard(group)" class="timer-tag timer-tag--grow" aria-hidden="true">
            <div class="timer-row">
              <span>长大中</span>
              <strong>{{ growSeconds(group) }}s</strong>
            </div>
            <span class="timer-bar">
              <i :style="{ width: `${growPercent(group)}%` }"></i>
            </span>
          </div>
        </div>
      </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.board-area {
  min-width: 0;
}

.board-viewport {
  position: relative;
  width: 100%;
  border: 1px solid rgba(101, 128, 84, 0.26);
  border-radius: 28px;
  background: #e8efd2;
  box-shadow:
    0 22px 40px rgba(58, 78, 42, 0.15),
    inset 0 1px 0 rgba(255, 255, 255, 0.72);
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: thin;
  scrollbar-color: #a9bd95 transparent;
}

.board-canvas {
  position: relative;
  width: 1100px;
  height: 620px;
  transform-origin: top left;
}

.board-sizer {
  position: relative;
  overflow: hidden;
}

.board-scenery {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.card-group {
  position: absolute;
  top: 0;
  left: 0;
  width: 132px;
  height: 158px;
  cursor: grab;
  touch-action: none;
  transition: transform 0.18s cubic-bezier(0.2, 0.8, 0.3, 1);
  -webkit-tap-highlight-color: transparent;
}

.card-group.is-merchant {
  cursor: pointer;
}

.card-group.is-dragging {
  cursor: grabbing;
  transition: none;
}

.stacked-card {
  position: absolute;
  top: 0;
  left: 0;
  transition:
    top 0.16s ease,
    box-shadow 0.16s ease,
    scale 0.14s ease;
}

.card-group:not(.is-dragging):hover > .stacked-card:last-child {
  top: -4px;
}

.card-group.is-merchant:hover > .stacked-card:last-child {
  top: -4px;
}

.card-group.is-merchant:focus-visible {
  outline: none;
}

.card-group.is-merchant:focus-visible > .stacked-card:last-child {
  outline: 3px solid rgba(57, 112, 120, 0.8);
  outline-offset: 4px;
}

.card-group.is-pressed > .stacked-card:last-child {
  scale: 1.02;
  box-shadow:
    0 2px 0 rgba(102, 80, 48, 0.2),
    0 12px 20px rgba(47, 66, 34, 0.18);
}

.card-group.is-dragging > .stacked-card:last-child {
  scale: 1.045;
  box-shadow:
    0 4px 0 rgba(102, 80, 48, 0.16),
    0 20px 30px rgba(47, 66, 34, 0.24);
}

.card-group.is-drop-ok > .stacked-card:last-child {
  top: -4px;
  outline: 3px solid rgba(64, 130, 77, 0.9);
  outline-offset: 4px;
  animation: drop-glow 0.9s ease-in-out infinite alternate;
}

.card-group.is-drop-blocked > .stacked-card:last-child {
  outline: 2px dashed rgba(191, 117, 63, 0.85);
  outline-offset: 4px;
}

.card-group.is-selected > .stacked-card:last-child {
  top: -4px;
  outline: 3px solid rgba(208, 159, 67, 0.95);
  outline-offset: 4px;
  box-shadow:
    0 0 0 8px rgba(231, 193, 110, 0.2),
    0 2px 0 rgba(102, 80, 48, 0.22),
    0 14px 22px rgba(53, 66, 35, 0.17);
}

.card-group.is-pulsing > .stacked-card:last-child {
  animation: card-settle 0.22s ease;
}

.stack-roster {
  position: absolute;
  bottom: calc(100% + 5px);
  left: 0;
  z-index: 10;
  display: flex;
  flex-wrap: wrap;
  gap: 3px;
  max-width: 178px;
  pointer-events: auto;
  cursor: grab;
  touch-action: none;
}

.roster-chip {
  padding: 1px 6px;
  border: 1px solid rgba(111, 126, 92, 0.22);
  border-radius: 999px;
  background: rgba(255, 250, 238, 0.95);
  color: #58684d;
  font-size: 9px;
  line-height: 1.55;
  white-space: nowrap;
  box-shadow: 0 1px 2px rgba(45, 60, 30, 0.08);
}

.timer-tag {
  position: absolute;
  right: 7px;
  bottom: 6px;
  left: 7px;
  z-index: 15;
  padding: 5px 7px 6px;
  border-radius: 10px;
  background: rgba(44, 59, 37, 0.93);
  color: #fff8e4;
  pointer-events: none;
  box-shadow: 0 4px 10px rgba(34, 50, 25, 0.2);
}

.timer-tag--grow {
  background: rgba(96, 65, 54, 0.92);
}

.timer-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 6px;
  font-size: 10px;
  line-height: 1.2;
  letter-spacing: 0.03em;
}

.timer-row strong {
  color: #ffe39a;
  font-size: 10px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.timer-bar {
  display: block;
  height: 4px;
  margin-top: 4px;
  overflow: hidden;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.2);
}

.timer-bar i {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: #f1c75b;
  transition: width 0.12s linear;
}

.timer-tag--grow .timer-bar i {
  background: #f5b6a5;
}

@keyframes drop-glow {
  from {
    outline-color: rgba(64, 130, 77, 0.62);
  }
  to {
    outline-color: rgba(64, 130, 77, 1);
  }
}

@keyframes card-settle {
  from {
    scale: 1.04;
  }
  to {
    scale: 1;
  }
}

@media (max-width: 760px) {
  .board-viewport {
    border-radius: 22px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .card-group,
  .stacked-card {
    transition: none;
  }

  .card-group.is-pulsing > .stacked-card:last-child {
    animation: none;
  }
}
</style>
