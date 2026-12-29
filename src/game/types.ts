export type CardType =
  | 'villager'
  | 'child'
  | 'potato'
  | 'bakedPotato'
  | 'land'
  | 'tree'
  | 'wood'
  | 'house'
  | 'campfire'
  | 'merchant'

export type RecipeId = 'plant' | 'chop' | 'bake' | 'build' | 'birth'

export interface CardDef {
  name: string
  description: string
}

export interface RecipeDef {
  id: RecipeId
  name: string
  jobLabel: string
  ingredients: Partial<Record<CardType, number>>
  consumed: Partial<Record<CardType, number>>
  produces: Partial<Record<CardType, number>>
  durationMs: number
  /** 完成后留在这个位置的那张牌 */
  stayType: CardType
  requiresFreeBed?: boolean
  maxConcurrent?: number
  accent: string
}

export interface CardInstance {
  id: string
  type: CardType
  /** 幼儿长大成人的时间戳（只有幼儿有） */
  growsAt?: number
}

export interface Job {
  recipeId: RecipeId
  startedAt: number
  endsAt: number
}

export interface CardGroup {
  id: string
  /** 牌堆左上角在 1100 × 620 桌面里的坐标 */
  x: number
  y: number
  cards: CardInstance[]
  job: Job | null
}

export interface ShopItemDef {
  type: CardType
  price: number
  blurb: string
  limit?: number
}

export interface GameStats {
  harvests: number
  bakes: number
  births: number
  grownUps: number
  sold: number
  earned: number
  purchases: number
}
