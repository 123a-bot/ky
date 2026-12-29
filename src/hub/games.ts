import type { Component } from 'vue'
import StackVillageGame from '../games/StackVillageGame.vue'
import FkpGame from '../games/FkpGame.vue'
import BidGame from '../games/BidGame.vue'

export interface GameEntry {
  id: string
  name: string
  component: Component


  
}

/**
 * 小游戏清单。
 * 以后加新游戏：新建一个组件，在这里 import 并追加一项就行；
 * 地图会自动多出一张同名入口卡片。
 */
export const GAMES: GameEntry[] = [
  { id: 'stack-village', name: '堆叠村', component: StackVillageGame },
  { id: 'fkp', name: '翻卡牌', component: FkpGame },
  { id: 'bid', name: '比大小', component: BidGame },
]
