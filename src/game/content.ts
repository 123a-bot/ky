import type { CardDef, CardType, RecipeDef, ShopItemDef } from './types'

export const CARD_DEFS: Record<CardType, CardDef> = {
  villager: {
    name: '村民',
    description: '成年人。能种土豆，也能一起迎接新成员。',
  },
  child: {
    name: '幼儿',
    description: '占一张床，不能干活；15 秒后长成成年村民。',
  },
  potato: {
    name: '土豆',
    description: '可以当种子，也能卖给商人。',
  },
  bakedPotato: {
    name: '烤土豆',
    description: '用篝火烤熟，商人愿意出 4 金币。',
  },
  land: {
    name: '土地',
    description: '和村民、土豆叠在一起，就能播种。',
  },
  tree: {
    name: '大树',
    description: '和一位村民叠在一起，3 秒砍成 2 份木材。',
  },
  wood: {
    name: '木材',
    description: '3 份木材和一位村民能盖一栋新房子。',
  },
  house: {
    name: '房子',
    description: '每栋房子提供 2 张床；有空床才能添丁或买村民。',
  },
  campfire: {
    name: '篝火',
    description: '和土豆叠在一起，3 秒后烤熟。',
  },
  merchant: {
    name: '商人',
    description: '点击商人可以卖作物、买物品。',
  },
}

export const RECIPES: RecipeDef[] = [
  {
    id: 'plant',
    name: '种土豆',
    jobLabel: '播种中',
    ingredients: { villager: 1, land: 1, potato: 1 },
    consumed: {},
    produces: { potato: 1 },
    durationMs: 6000,
    stayType: 'land',
    accent: '#6f945c',
  },
  {
    id: 'chop',
    name: '砍树',
    jobLabel: '砍树中',
    ingredients: { villager: 1, tree: 1 },
    consumed: { tree: 1 },
    produces: { wood: 2 },
    durationMs: 3000,
    stayType: 'villager',
    accent: '#8a6b45',
  },
  {
    id: 'bake',
    name: '烤土豆',
    jobLabel: '烤制中',
    ingredients: { campfire: 1, potato: 1 },
    consumed: { potato: 1 },
    produces: { bakedPotato: 1 },
    durationMs: 3000,
    stayType: 'campfire',
    accent: '#dc7f3f',
  },
  {
    id: 'build',
    name: '盖房子',
    jobLabel: '盖房中',
    ingredients: { villager: 1, wood: 3 },
    consumed: { wood: 3 },
    produces: { house: 1 },
    durationMs: 8000,
    stayType: 'house',
    accent: '#c78767',
  },
  {
    id: 'birth',
    name: '迎接新成员',
    jobLabel: '添丁中',
    ingredients: { villager: 2, house: 1 },
    consumed: {},
    produces: { child: 1 },
    durationMs: 10000,
    stayType: 'house',
    accent: '#d58b82',
    requiresFreeBed: true,
    maxConcurrent: 1,
  },
]

export const CHILD_GROW_MS = 15000
export const WIN_POPULATION = 4

export const SELL_PRICES: Partial<Record<CardType, number>> = {
  potato: 2,
  bakedPotato: 4,
}

export const SHOP_ITEMS: ShopItemDef[] = [
  { type: 'villager', price: 10, blurb: '新村民是成年人，马上能干活', limit: 1 },
  { type: 'campfire', price: 6, blurb: '叠上土豆烤一烤，能多卖 2 金币' },
  { type: 'tree', price: 5, blurb: '和村民叠在一起砍木材，能再盖新房' },
  { type: 'potato', price: 2, blurb: '补一颗种子，不怕把土豆用完' },
]

export function getRecipe(id: RecipeDef['id']): RecipeDef {
  const recipe = RECIPES.find((item) => item.id === id)
  if (!recipe) throw new Error(`Unknown recipe: ${id}`)
  return recipe
}
