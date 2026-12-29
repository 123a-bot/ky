import { computed, reactive } from 'vue'
import {
  CARD_DEFS,
  CHILD_GROW_MS,
  RECIPES,
  SELL_PRICES,
  SHOP_ITEMS,
  WIN_POPULATION,
  getRecipe,
} from './content'
import { clearToasts, toast } from './toast'
import type {
  CardGroup,
  CardInstance,
  CardType,
  GameStats,
  Job,
  RecipeDef,
} from './types'

export const BOARD_W = 1100
export const BOARD_H = 620
export const CARD_W = 132
export const CARD_H = 158
export const MIN_BOARD_SCALE = 0.48

const SIDE_EDGE = 10
const TOP_EDGE = 28
const PAD_X = 12
const PAD_Y = 22
const BEST_TIME_KEY = 'ddxc-best-time-v1'

const ALL_TYPES = Object.keys(CARD_DEFS) as CardType[]
const STACKABLE_OUTPUTS: CardType[] = ['potato', 'bakedPotato', 'wood']

interface GameState {
  groups: CardGroup[]
  coins: number
  boughtVillager: boolean
  startedAt: number | null
  finishedAt: number | null
  hasWon: boolean
  newRecord: boolean
  bestTimeMs: number | null
  now: number
  runId: number
  stats: GameStats
}

function freshStats(): GameStats {
  return {
    harvests: 0,
    bakes: 0,
    births: 0,
    grownUps: 0,
    sold: 0,
    earned: 0,
    purchases: 0,
  }
}

function readBestTime(): number | null {
  if (typeof window === 'undefined') return null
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
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(BEST_TIME_KEY, String(Math.round(value)))
  } catch {
    // 无痕模式或存储被禁用时，忽略即可
  }
}

export const game = reactive<GameState>({
  groups: [],
  coins: 0,
  boughtVillager: false,
  startedAt: null,
  finishedAt: null,
  hasWon: false,
  newRecord: false,
  bestTimeMs: readBestTime(),
  now: Date.now(),
  runId: 0,
  stats: freshStats(),
})

let sequence = 0

function nextId(prefix: string): string {
  sequence += 1
  return `${prefix}-${sequence}`
}

function makeCard(type: CardType, growsAt?: number): CardInstance {
  const card: CardInstance = { id: nextId('card'), type }
  if (growsAt !== undefined) card.growsAt = growsAt
  return card
}

function makeGroup(cards: CardInstance[], x: number, y: number): CardGroup {
  return { id: nextId('group'), x, y, cards, job: null }
}

function createInitialGroups(): CardGroup[] {
  const layout: Array<{ type: CardType; x: number; y: number }> = [
    { type: 'land', x: 132, y: 108 },
    { type: 'house', x: 752, y: 60 },
    { type: 'villager', x: 360, y: 308 },
    { type: 'potato', x: 558, y: 396 },
    { type: 'merchant', x: 884, y: 316 },
    { type: 'tree', x: 132, y: 390 },
    { type: 'tree', x: 552, y: 96 },
  ]

  return layout.map(({ type, x, y }) => makeGroup([makeCard(type)], x, y))
}

export function resetGame(startNow = true): void {
  clearToasts()
  game.groups = createInitialGroups()
  game.coins = 0
  game.boughtVillager = false
  game.startedAt = startNow ? Date.now() : null
  game.finishedAt = null
  game.hasWon = false
  game.newRecord = false
  game.now = Date.now()
  game.stats = freshStats()
  game.runId += 1
}

export function beginGame(): void {
  if (game.startedAt !== null) return
  const now = Date.now()
  game.startedAt = now
  game.now = now
}

let clockTimer: number | null = null

export function startClock(): void {
  if (clockTimer !== null) return
  clockTimer = window.setInterval(() => {
    const now = Date.now()
    game.now = now
    if (game.startedAt !== null) tick(now)
  }, 80)
}

export function stopClock(): void {
  if (clockTimer !== null) {
    window.clearInterval(clockTimer)
    clockTimer = null
  }
}

/* ------------------------------------------------------------------ */
/* 数量与住房                                                          */
/* ------------------------------------------------------------------ */

export function countCards(type: CardType, groups: CardGroup[] = game.groups): number {
  let total = 0
  for (const group of groups) {
    for (const card of group.cards) {
      if (card.type === type) total += 1
    }
  }
  return total
}

export const adultCount = computed(() => countCards('villager'))

export const housing = computed(() => {
  const houses = countCards('house')
  const residents = countCards('villager') + countCards('child')
  const pendingBirths = game.groups.filter((group) => group.job?.recipeId === 'birth').length
  const capacity = houses * 2
  return {
    houses,
    capacity,
    residents,
    pendingBirths,
    freeBeds: capacity - residents - pendingBirths,
  }
})

export function formatTime(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

/* ------------------------------------------------------------------ */
/* 叠牌与配方                                                          */
/* ------------------------------------------------------------------ */

type Counts = Partial<Record<CardType, number>>

function countsOf(cards: CardInstance[]): Counts {
  const counts: Counts = {}
  for (const card of cards) counts[card.type] = (counts[card.type] ?? 0) + 1
  return counts
}

/** 牌堆里的牌是否包含某个配方需要的全部材料（多余的牌不影响） */
function hasIngredients(counts: Counts, recipe: RecipeDef): boolean {
  for (const type of ALL_TYPES) {
    if ((counts[type] ?? 0) < (recipe.ingredients[type] ?? 0)) return false
  }
  return true
}

function canStartRecipe(recipe: RecipeDef): boolean {
  if (recipe.maxConcurrent !== undefined) {
    const active = game.groups.filter((group) => group.job?.recipeId === recipe.id).length
    if (active >= recipe.maxConcurrent) return false
  }
  if (recipe.requiresFreeBed && housing.value.freeBeds <= 0) return false
  return true
}

/** 牌堆满足配方材料时自动开工；多个都满足时按配方册顺序取第一个 */
function tryStartRecipe(group: CardGroup, now = Date.now()): RecipeDef | null {
  if (group.job || group.cards.length === 0) return null

  const counts = countsOf(group.cards)
  for (const recipe of RECIPES) {
    if (!hasIngredients(counts, recipe)) continue
    if (!canStartRecipe(recipe)) continue
    group.job = {
      recipeId: recipe.id,
      startedAt: now,
      endsAt: now + recipe.durationMs,
    }
    return recipe
  }
  return null
}

/** 空床变多后，把还在等待条件的牌堆重新检查一遍 */
function resumeIdleGroups(now = Date.now()): void {
  for (const group of game.groups) {
    if (!group.job) tryStartRecipe(group, now)
  }
}

function nearestIdleStack(type: CardType, originX: number, originY: number): CardGroup | undefined {
  let nearest: CardGroup | undefined
  let best = Number.POSITIVE_INFINITY
  for (const group of game.groups) {
    if (group.job || group.cards.length === 0) continue
    if (!group.cards.every((card) => card.type === type)) continue
    const distance = (group.x - originX) ** 2 + (group.y - originY) ** 2
    if (distance < best) {
      best = distance
      nearest = group
    }
  }
  return nearest
}

export interface MergePreview {
  ok: boolean
  recipe: RecipeDef | null
  reason: string | null
}

export function previewMerge(sourceId: string, targetId: string): MergePreview {
  if (sourceId === targetId) {
    return { ok: false, recipe: null, reason: '不能和自己叠在一起呀' }
  }

  const source = game.groups.find((group) => group.id === sourceId)
  const target = game.groups.find((group) => group.id === targetId)
  if (!source || !target) {
    return { ok: false, recipe: null, reason: '这叠牌已经不在桌上啦' }
  }

  // 任何牌都可以互相叠放；叠好后满足配方会自动开工
  return { ok: true, recipe: null, reason: null }
}

export interface MergeResult {
  ok: boolean
  recipe: RecipeDef | null
  message: string
}

export function mergeGroups(sourceId: string, targetId: string): MergeResult {
  const preview = previewMerge(sourceId, targetId)
  if (!preview.ok) {
    return { ok: false, recipe: preview.recipe, message: preview.reason ?? '这两叠牌叠不到一起' }
  }

  const source = game.groups.find((group) => group.id === sourceId)
  const target = game.groups.find((group) => group.id === targetId)
  if (!source || !target) {
    return { ok: false, recipe: null, message: '这叠牌已经不在桌上啦' }
  }

  const carriedJob = source.job
  target.cards.push(...source.cards)
  if (!target.job && carriedJob) target.job = carriedJob
  game.groups = game.groups.filter((group) => group.id !== sourceId)

  const now = Date.now()
  const started = tryStartRecipe(target, now)
  if (started) game.now = now

  return {
    ok: true,
    recipe: started,
    message: started ? `开工：${started.name}` : '叠好啦',
  }
}

/**
 * 把牌堆最上面的一张拖出来，变成独立的一堆。
 * 如果这叠牌正在工作，拖走牌会中断当前这一轮；若剩下的牌仍满足配方，会自动接着开工。
 */
export function detachTopCard(groupId: string): string | null {
  const group = game.groups.find((item) => item.id === groupId)
  if (!group || group.cards.length <= 1) return null

  const wasWorking = group.job !== null
  group.job = null

  const top = group.cards.pop()
  if (!top) return null

  const detached = makeGroup([top], group.x, group.y)
  game.groups.push(detached)

  const restarted = tryStartRecipe(group)
  if (wasWorking && !restarted) toast('停下来了，重新叠好可以再开工', 'info')
  return detached.id
}

/* ------------------------------------------------------------------ */
/* 位置与找空位                                                        */
/* ------------------------------------------------------------------ */

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function clampGroupPosition(x: number, y: number): { x: number; y: number } {
  return {
    x: clamp(x, SIDE_EDGE, BOARD_W - CARD_W - SIDE_EDGE),
    y: clamp(y, TOP_EDGE, BOARD_H - CARD_H - SIDE_EDGE),
  }
}

function overlapsExisting(x: number, y: number): boolean {
  for (const group of game.groups) {
    if (
      x < group.x + CARD_W + PAD_X &&
      x + CARD_W + PAD_X > group.x &&
      y < group.y + CARD_H + PAD_Y &&
      y + CARD_H + PAD_Y > group.y
    ) {
      return true
    }
  }
  return false
}

function searchFreeSpot(preferX: number, preferY: number): { x: number; y: number } | null {
  const minX = SIDE_EDGE
  const maxX = BOARD_W - CARD_W - SIDE_EDGE
  const minY = TOP_EDGE
  const maxY = BOARD_H - CARD_H - SIDE_EDGE
  const px = clamp(preferX, minX, maxX)
  const py = clamp(preferY, minY, maxY)

  if (!overlapsExisting(px, py)) return { x: px, y: py }

  let bestX = 0
  let bestY = 0
  let found = false
  let bestScore = Number.POSITIVE_INFINITY
  const step = 10

  for (let y = minY; y <= maxY; y += step) {
    for (let x = minX; x <= maxX; x += step) {
      if (overlapsExisting(x, y)) continue
      const dx = x - px
      const dy = y - py
      // 稍微更喜欢往右、往下放，避免挡住上方的说明标签
      const score = dx * dx + dy * dy + (dy < 0 ? 5000 : 0) + Math.abs(dx) * 2
      if (score < bestScore) {
        bestScore = score
        bestX = x
        bestY = y
        found = true
      }
    }
  }

  return found ? { x: bestX, y: bestY } : null
}

function findFreeSpot(preferX: number, preferY: number): { x: number; y: number } {
  const spot = searchFreeSpot(preferX, preferY)
  if (spot) return spot

  return {
    x: clamp(preferX, SIDE_EDGE, BOARD_W - CARD_W - SIDE_EDGE),
    y: clamp(preferY, TOP_EDGE, BOARD_H - CARD_H - SIDE_EDGE),
  }
}

function defaultSpawnPoint(): { x: number; y: number } {
  const merchant = game.groups.find((group) =>
    group.cards.some((card) => card.type === 'merchant'),
  )
  if (merchant) return { x: merchant.x - 150, y: merchant.y - 10 }
  return { x: BOARD_W / 2 - CARD_W / 2, y: BOARD_H / 2 - CARD_H / 2 }
}

function spawnNewCard(type: CardType): void {
  const prefer = defaultSpawnPoint()
  const spot = findFreeSpot(prefer.x, prefer.y)
  game.groups.push(makeGroup([makeCard(type)], spot.x, spot.y))
}

/* ------------------------------------------------------------------ */
/* 计时：完成配方、幼儿长大                                             */
/* ------------------------------------------------------------------ */

function finishJob(group: CardGroup, now: number): void {
  const job = group.job
  if (!job) return

  const recipe = getRecipe(job.recipeId)
  const originX = group.x
  const originY = group.y

  const remaining = [...group.cards]

  for (const type of ALL_TYPES) {
    let need = recipe.consumed[type] ?? 0
    for (let i = remaining.length - 1; i >= 0 && need > 0; i -= 1) {
      const card = remaining[i]
      if (card && card.type === type) {
        remaining.splice(i, 1)
        need -= 1
      }
    }
  }

  const produced: CardInstance[] = []
  for (const type of ALL_TYPES) {
    const count = recipe.produces[type] ?? 0
    for (let i = 0; i < count; i += 1) {
      produced.push(makeCard(type, type === 'child' ? now + CHILD_GROW_MS : undefined))
    }
  }

  // 完成一轮后把整叠牌留在原地（只扣掉消耗的牌），产物另外摆到旁边
  group.cards = remaining
  group.job = null

  if (group.cards.length === 0) {
    game.groups = game.groups.filter((item) => item.id !== group.id)
  }

  for (const type of STACKABLE_OUTPUTS) {
    const cards = produced.filter((card) => card.type === type)
    if (cards.length === 0) continue

    const target = nearestIdleStack(type, originX, originY)
    if (target) {
      target.cards.push(...cards)
      continue
    }

    let spot = searchFreeSpot(originX, originY)
    if (!spot && recipe.id === 'chop') spot = findFreeSpot(originX, originY)
    if (spot) game.groups.push(makeGroup(cards, spot.x, spot.y))
  }

  for (const card of produced.filter((card) => !STACKABLE_OUTPUTS.includes(card.type))) {
    const spot = findFreeSpot(originX, originY)
    if (spot) game.groups.push(makeGroup([card], spot.x, spot.y))
  }

  if (recipe.id === 'plant') {
    game.stats.harvests += 1
  } else if (recipe.id === 'bake') {
    game.stats.bakes += 1
  } else if (recipe.id === 'birth') {
    game.stats.births += 1
    toast('家里添了一位小成员！', 'good')
  } else if (recipe.id === 'chop') {
    toast('砍好了，得到 2 份木材！', 'good')
  } else if (recipe.id === 'build') {
    toast('新房子盖好啦！', 'good')
  }

  // 这一轮结束后，剩下的牌若还满足某个配方（比如篝火上还有土豆、房子里条件够了），自动接着开工
  resumeIdleGroups(now)
}

function checkWin(now: number): void {
  if (game.hasWon) return
  if (adultCount.value < WIN_POPULATION) return

  game.hasWon = true
  game.finishedAt = now

  const elapsed = Math.max(0, now - (game.startedAt ?? now))
  const previousBest = game.bestTimeMs
  if (previousBest === null || elapsed < previousBest) {
    game.bestTimeMs = elapsed
    game.newRecord = true
    saveBestTime(elapsed)
  } else {
    game.newRecord = false
  }
}

function tick(now: number): void {
  if (game.startedAt === null) return

  const dueIds = game.groups
    .filter((group) => group.job !== null && now >= group.job.endsAt)
    .map((group) => group.id)

  for (const id of dueIds) {
    const group = game.groups.find((item) => item.id === id)
    if (group?.job) finishJob(group, now)
  }

  let grownCount = 0
  for (const group of game.groups) {
    for (const card of group.cards) {
      if (card.type === 'child' && card.growsAt !== undefined && now >= card.growsAt) {
        card.type = 'villager'
        delete card.growsAt
        grownCount += 1
        game.stats.grownUps += 1
      }
    }
  }

  if (grownCount > 0) {
    toast(
      grownCount > 1 ? `${grownCount} 位幼儿一起长大啦！` : '幼儿长大成年，可以帮忙啦！',
      'good',
    )
    resumeIdleGroups(now)
    checkWin(now)
  }
}

/* ------------------------------------------------------------------ */
/* 商店                                                                */
/* ------------------------------------------------------------------ */

export interface ShopActionResult {
  ok: boolean
  message: string
}

export function sellableCount(type: CardType): number {
  let total = 0
  for (const group of game.groups) {
    if (group.job) continue
    for (const card of group.cards) {
      if (card.type === type) total += 1
    }
  }
  return total
}

export function getBuyIssue(type: CardType): string | null {
  const item = SHOP_ITEMS.find((entry) => entry.type === type)
  if (!item) return '这件东西不卖'

  if (type === 'villager') {
    if (game.boughtVillager) return '已招募'
    if (housing.value.freeBeds <= 0) return '没有空床'
  }

  if (game.coins < item.price) {
    return `还差 ${item.price - game.coins} 金币`
  }

  return null
}

const BUY_MESSAGES: Partial<Record<CardType, string>> = {
  villager: '新村民加入了小村！',
  house: '新房子盖好啦，多了 2 张床！',
  campfire: '篝火支起来了！',
  tree: '种下一棵树，砍了能得 2 份木材。',
  potato: '买到 1 个土豆种子。',
}

export function buyCard(type: CardType): ShopActionResult {
  const item = SHOP_ITEMS.find((entry) => entry.type === type)
  if (!item) return { ok: false, message: '这件东西不卖' }

  const issue = getBuyIssue(type)
  if (issue) return { ok: false, message: issue }

  game.coins -= item.price
  spawnNewCard(type)
  game.stats.purchases += 1

  if (type === 'villager') {
    game.boughtVillager = true
  }

  toast(BUY_MESSAGES[type] ?? `买到 ${CARD_DEFS[type].name}`, 'gold')
  const now = Date.now()
  resumeIdleGroups(now)
  checkWin(now)

  return { ok: true, message: BUY_MESSAGES[type] ?? '买好啦' }
}

export function sellOne(type: CardType): ShopActionResult {
  const price = SELL_PRICES[type]
  if (!price) return { ok: false, message: '这个不能卖' }

  if (sellableCount(type) <= 0) {
    return { ok: false, message: `没有可卖的${CARD_DEFS[type].name}` }
  }

  // 先挑只有一张牌的牌堆，尽量别拆散已经叠起来的半成品
  const candidates = [...game.groups]
    .filter((group) => !group.job)
    .sort((a, b) => a.cards.length - b.cards.length)

  let sold = false
  for (const group of candidates) {
    const index = group.cards.findIndex((card) => card.type === type)
    if (index === -1) continue

    group.cards.splice(index, 1)
    if (group.cards.length === 0) {
      game.groups = game.groups.filter((item) => item.id !== group.id)
    }
    sold = true
    break
  }

  if (!sold) return { ok: false, message: '没有可卖的作物' }

  game.coins += price
  game.stats.sold += 1
  game.stats.earned += price
  toast(`卖出 1 个${CARD_DEFS[type].name}，+${price} 金币`, 'gold')

  return { ok: true, message: '卖出去啦' }
}

export function getRecipeOfJob(job: Job): RecipeDef {
  return getRecipe(job.recipeId)
}

export function getAllRecipes(): RecipeDef[] {
  return RECIPES
}

// 页面加载时先摆好开局，但计时和交互要等玩家点“开始叠牌”
resetGame(false)
