<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { CARD_DEFS, SELL_PRICES, SHOP_ITEMS } from '../game/content'
import type { CardType } from '../game/types'
import { toast } from '../game/toast'
import {
  adultCount,
  buyCard,
  game,
  getBuyIssue,
  housing,
  sellOne,
  sellableCount,
} from '../game/village'
import CardGlyph from './CardGlyph.vue'

const emit = defineEmits<{
  (event: 'close'): void
}>()

const closeButton = ref<HTMLButtonElement | null>(null)

const sellTypeList: CardType[] = ['potato', 'bakedPotato']

interface SellRow {
  type: CardType
  name: string
  price: number
  count: number
}

interface BuyRow {
  type: CardType
  name: string
  price: number
  blurb: string
  issue: string | null
  soldOut: boolean
}

const sellRows = computed<SellRow[]>(() =>
  sellTypeList.map((type) => ({
    type,
    name: CARD_DEFS[type].name,
    price: SELL_PRICES[type] ?? 0,
    count: sellableCount(type),
  })),
)

const buyRows = computed<BuyRow[]>(() =>
  SHOP_ITEMS.map((item) => ({
    type: item.type,
    name: CARD_DEFS[item.type].name,
    price: item.price,
    blurb: item.blurb,
    issue: getBuyIssue(item.type),
    soldOut: item.type === 'villager' && game.boughtVillager,
  })),
)

function trySell(type: CardType): void {
  const result = sellOne(type)
  if (!result.ok) toast(result.message, 'warn')
}

function tryBuy(type: CardType): void {
  const result = buyCard(type)
  if (!result.ok) toast(result.message, 'warn')
}

function close(): void {
  emit('close')
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.stopPropagation()
    close()
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  void nextTick(() => closeButton.value?.focus())
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <Teleport to="body">
    <div class="modal-backdrop" role="presentation" @click.self="close">
      <section
        class="dialog shop-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="shop-title"
      >
        <header class="shop-head">
          <div class="shop-avatar" aria-hidden="true">
            <CardGlyph type="merchant" />
          </div>
          <div class="shop-heading">
            <p class="dialog-kicker">村口的小摊</p>
            <h2 id="shop-title">商人的小摊</h2>
            <p class="shop-quote">“新收的土豆我都收！缺什么，也尽管挑。”</p>
          </div>
          <button
            ref="closeButton"
            class="dialog-close"
            type="button"
            aria-label="关闭商店"
            @click="close"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </header>

        <div class="shop-stats" aria-label="当前状态">
          <span class="stat-chip stat-chip--coin">
            <span aria-hidden="true">🪙</span>
            <strong>{{ game.coins }}</strong> 金币
          </span>
          <span class="stat-chip">
            <span aria-hidden="true">🛏</span>
            空床 <strong>{{ housing.freeBeds }}</strong> 张
          </span>
          <span class="stat-chip">
            成年村民 <strong>{{ adultCount }}</strong> / 4
          </span>
        </div>

        <div class="shop-columns">
          <section class="shop-section" aria-labelledby="sell-title">
            <div class="shop-section-head">
              <h3 id="sell-title">卖出作物</h3>
              <span>把收成换成金币</span>
            </div>

            <ul class="trade-list">
              <li v-for="row in sellRows" :key="row.type" class="trade-row">
                <div class="trade-icon" :class="`tone-${row.type}`" aria-hidden="true">
                  <CardGlyph :type="row.type" />
                </div>
                <div class="trade-info">
                  <div class="trade-name-line">
                    <strong>{{ row.name }}</strong>
                    <span class="trade-price">{{ row.price }} 金币 / 个</span>
                  </div>
                  <p class="trade-blurb">手头有 {{ row.count }} 个可以卖</p>
                </div>
                <button
                  class="trade-btn trade-btn--sell"
                  type="button"
                  :disabled="row.count === 0"
                  @click="trySell(row.type)"
                >
                  卖 1 个
                </button>
              </li>
            </ul>

          </section>

          <section class="shop-section" aria-labelledby="buy-title">
            <div class="shop-section-head">
              <h3 id="buy-title">买入物品</h3>
              <span>把金币变成新家当</span>
            </div>

            <ul class="trade-list">
              <li
                v-for="row in buyRows"
                :key="row.type"
                class="trade-row"
                :class="{ 'is-soldout': row.soldOut }"
              >
                <div class="trade-icon" :class="`tone-${row.type}`" aria-hidden="true">
                  <CardGlyph :type="row.type" />
                </div>
                <div class="trade-info">
                  <div class="trade-name-line">
                    <strong>{{ row.name }}</strong>
                    <span class="trade-price">{{ row.price }} 金币</span>
                  </div>
                  <p class="trade-blurb">{{ row.blurb }}</p>
                  <p v-if="row.issue" class="trade-issue">{{ row.issue }}</p>
                </div>
                <button
                  class="trade-btn"
                  type="button"
                  :disabled="row.issue !== null"
                  @click="tryBuy(row.type)"
                >
                  {{ row.soldOut ? '已招募' : '购买' }}
                </button>
              </li>
            </ul>
          </section>
        </div>

        <footer class="shop-footer">
          <button class="btn btn-primary" type="button" @click="close">回到村子</button>
        </footer>
      </section>
    </div>
  </Teleport>
</template>

<style scoped>
.shop-dialog {
  width: min(890px, 100%);
  padding: 0;
  overflow-x: hidden;
  overflow-y: auto;
}

.shop-head {
  position: relative;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 24px 28px 18px;
  background:
    radial-gradient(circle at 20% 0%, rgba(255, 235, 183, 0.65), transparent 42%),
    linear-gradient(135deg, #f9f1dd, #f2ead6);
  border-bottom: 1px solid rgba(135, 124, 94, 0.17);
}

.shop-avatar {
  display: grid;
  flex: none;
  place-items: center;
  width: 72px;
  height: 72px;
  border: 1px solid #c3d3d4;
  border-radius: 22px;
  background: #e5eef0;
  box-shadow: 0 4px 0 #ccd9d7;
}

.shop-avatar :deep(.card-glyph) {
  width: 58px;
  height: 58px;
}

.shop-heading {
  min-width: 0;
  padding-right: 38px;
}

.dialog-kicker {
  margin: 0 0 2px;
  color: #968c71;
  font-size: 11px;
  letter-spacing: 0.1em;
}

.shop-heading h2 {
  margin: 0;
  color: #354431;
  font-family: var(--font-display);
  font-size: clamp(25px, 3vw, 31px);
  line-height: 1.25;
  letter-spacing: 0.06em;
}

.shop-quote {
  margin: 4px 0 0;
  color: #7e806d;
  font-size: 12px;
  line-height: 1.5;
}

.dialog-close {
  position: absolute;
  top: 16px;
  right: 16px;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  padding: 0;
  border: 1px solid rgba(105, 107, 86, 0.2);
  border-radius: 50%;
  background: rgba(255, 252, 241, 0.75);
  color: #6e7261;
  cursor: pointer;
  transition:
    background 0.15s ease,
    transform 0.15s ease;
}

.dialog-close:hover {
  background: #fffaf0;
  transform: rotate(-8deg);
}

.dialog-close svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
}

.shop-stats {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 13px 28px 0;
}

.stat-chip {
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
  padding: 5px 11px;
  border: 1px solid rgba(121, 130, 105, 0.2);
  border-radius: 999px;
  background: #f8f3e5;
  color: #7a816e;
  font-size: 11px;
  line-height: 1.4;
  white-space: nowrap;
}

.stat-chip strong {
  color: #40543b;
  font-size: 15px;
  font-weight: 800;
}

.stat-chip--coin {
  border-color: #e7d29e;
  background: #fff7df;
  color: #876a35;
}

.stat-chip--coin strong {
  color: #9b6518;
}

.shop-columns {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 20px;
  padding: 14px 28px 8px;
}

.shop-section {
  min-width: 0;
}

.shop-section-head {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 9px;
}

.shop-section-head h3 {
  margin: 0;
  color: #46573f;
  font-family: var(--font-display);
  font-size: 19px;
  letter-spacing: 0.07em;
}

.shop-section-head span {
  color: #9b9e8d;
  font-size: 10.5px;
}

.trade-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.trade-row {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 63px;
  padding: 8px 9px;
  border: 1px solid rgba(132, 137, 113, 0.17);
  border-radius: 16px;
  background: #fffdf6;
  transition:
    border-color 0.15s ease,
    background 0.15s ease;
}

.trade-row:hover {
  border-color: rgba(107, 131, 89, 0.3);
  background: #fffdf2;
}

.trade-row.is-soldout {
  background: #f6f3e8;
}

.trade-icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: #eef0df;
}

.trade-icon :deep(.card-glyph) {
  width: 36px;
  height: 36px;
}

.trade-icon.tone-potato {
  background: #f8e8b9;
}

.trade-icon.tone-bakedPotato {
  background: #f8dfae;
}

.trade-icon.tone-villager {
  background: #deead6;
}

.trade-icon.tone-house {
  background: #f6dace;
}

.trade-icon.tone-campfire {
  background: #fee7ca;
}

.trade-icon.tone-tree {
  background: #d8e9ce;
}

.trade-icon.tone-wood {
  background: #eed9bb;
}

.trade-info {
  flex: 1;
  min-width: 0;
}

.trade-name-line {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 2px 7px;
}

.trade-name-line strong {
  color: #3d4d36;
  font-size: 14px;
  font-weight: 700;
}

.trade-price {
  color: #a17a36;
  font-size: 10.5px;
  white-space: nowrap;
}

.trade-blurb {
  overflow: hidden;
  margin: 1px 0 0;
  color: #8b8e7d;
  font-size: 10.5px;
  line-height: 1.45;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.trade-issue {
  margin: 1px 0 0;
  color: #b46a4e;
  font-size: 10.5px;
  line-height: 1.45;
}

.trade-btn {
  flex: none;
  padding: 7px 11px;
  border: 0;
  border-radius: 10px;
  background: #4f7357;
  color: #fff9e8;
  font-size: 11px;
  font-weight: 700;
  line-height: 1.2;
  white-space: nowrap;
  cursor: pointer;
  box-shadow: 0 2px 0 #38543e;
  transition:
    transform 0.12s ease,
    background 0.12s ease;
}

.trade-btn:hover:not(:disabled) {
  background: #42664c;
  transform: translateY(-1px);
}

.trade-btn:active:not(:disabled) {
  transform: translateY(1px);
  box-shadow: none;
}

.trade-btn--sell {
  background: #c68a3d;
  box-shadow: 0 2px 0 #9d6c2a;
}

.trade-btn--sell:hover:not(:disabled) {
  background: #b87c32;
}

.trade-btn:disabled {
  background: #dedccd;
  color: #9b9d8f;
  cursor: not-allowed;
  box-shadow: 0 2px 0 #cbc9bb;
}

.shop-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 16px;
  margin-top: 6px;
  padding: 14px 28px 20px;
  border-top: 1px solid rgba(130, 131, 108, 0.13);
}

@media (max-width: 760px) {
  .shop-head {
    gap: 11px;
    padding: 18px 18px 14px;
  }

  .shop-avatar {
    width: 54px;
    height: 54px;
    border-radius: 16px;
  }

  .shop-avatar :deep(.card-glyph) {
    width: 44px;
    height: 44px;
  }

  .shop-quote {
    display: none;
  }

  .shop-stats {
    padding: 10px 18px 0;
  }

  .shop-columns {
    grid-template-columns: 1fr;
    gap: 18px;
    padding: 14px 18px 4px;
  }

  .shop-footer {
    padding: 12px 18px 18px;
  }

  .shop-footer .btn {
    width: 100%;
  }

  .trade-blurb {
    white-space: normal;
  }
}
</style>
