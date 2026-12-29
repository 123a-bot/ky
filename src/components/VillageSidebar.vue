<script setup lang="ts">
import { computed } from 'vue'
import { CARD_DEFS, CHILD_GROW_MS, RECIPES, WIN_POPULATION } from '../game/content'
import type { CardType, RecipeDef } from '../game/types'
import { adultCount } from '../game/village'
import CardGlyph from './CardGlyph.vue'

interface Pair {
  type: CardType
  count: number
}

const pips = computed(() =>
  Array.from({ length: WIN_POPULATION }, (_, index) => index < adultCount.value),
)
const goalPercent = computed(() => Math.min(100, (adultCount.value / WIN_POPULATION) * 100))

function pairsOf(map: Partial<Record<CardType, number>>): Pair[] {
  return Object.entries(map).map(([type, count]) => ({
    type: type as CardType,
    count: count ?? 1,
  }))
}

function ingredientsOf(recipe: RecipeDef): Pair[] {
  return pairsOf(recipe.ingredients)
}

function producesOf(recipe: RecipeDef): Pair[] {
  return pairsOf(recipe.produces)
}

function secondsOf(ms: number): string {
  return String(ms / 1000)
}

const growSeconds = String(CHILD_GROW_MS / 1000)
</script>

<template>
  <aside class="sidebar" aria-label="村务与配方">
    <section class="paper-panel goal-panel">
      <div class="panel-topline">
        <span class="eyebrow">村庄目标</span>
        <span class="goal-fraction">
          <strong>{{ adultCount }}</strong>
          <span>/ {{ WIN_POPULATION }}</span>
        </span>
      </div>

      <div
        class="goal-pips"
        role="img"
        :aria-label="`成年村民 ${adultCount} 位，共需 ${WIN_POPULATION} 位`"
      >
        <span
          v-for="(filled, index) in pips"
          :key="index"
          class="goal-pip"
          :class="{ 'is-filled': filled }"
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24">
            <circle cx="12" cy="8" r="3.8" />
            <path d="M4.6 21c.5-4.5 3.6-7 7.4-7s6.9 2.5 7.4 7Z" />
          </svg>
        </span>
      </div>

      <div class="goal-track" aria-hidden="true">
        <i :style="{ width: `${goalPercent}%` }"></i>
      </div>
    </section>

    <section class="paper-panel recipe-panel">
      <div class="panel-topline">
        <span class="eyebrow">配方册</span>
      </div>

      <ul class="recipe-list">
        <li v-for="recipe in RECIPES" :key="recipe.id" class="recipe-row">
          <div class="recipe-line">
            <template v-for="(pair, index) in ingredientsOf(recipe)" :key="pair.type">
              <span v-if="index > 0" class="recipe-plus">+</span>
              <span class="recipe-token">
                <span class="tiny-glyph"><CardGlyph :type="pair.type" /></span>
                {{ CARD_DEFS[pair.type].name }}<em v-if="pair.count > 1">×{{ pair.count }}</em>
              </span>
            </template>

            <span class="recipe-arrow">→</span>

            <template v-for="pair in producesOf(recipe)" :key="pair.type">
              <span class="recipe-token recipe-token--out">
                <span class="tiny-glyph"><CardGlyph :type="pair.type" /></span>
                {{ CARD_DEFS[pair.type].name }}<em v-if="pair.count > 1">×{{ pair.count }}</em>
              </span>
            </template>
          </div>

          <div class="recipe-foot">
            <span>{{ secondsOf(recipe.durationMs) }} 秒</span>
          </div>
        </li>

        <li class="recipe-row recipe-row--growth">
          <div class="recipe-line">
            <span class="recipe-token">
              <span class="tiny-glyph"><CardGlyph type="child" /></span>
              幼儿
            </span>
            <span class="recipe-arrow">→</span>
            <span class="recipe-token recipe-token--out">
              <span class="tiny-glyph"><CardGlyph type="villager" /></span>
              成年村民
            </span>
          </div>
          <div class="recipe-foot">
            <span>{{ growSeconds }} 秒</span>
          </div>
        </li>
      </ul>
    </section>

  </aside>
</template>

<style scoped>
.sidebar {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
}

.paper-panel {
  padding: 18px 18px 16px;
  border: 1px solid rgba(125, 132, 101, 0.22);
  border-radius: 22px;
  background:
    linear-gradient(135deg, rgba(255, 255, 255, 0.35), transparent 45%),
    #fbf6e9;
  box-shadow:
    0 2px 0 rgba(191, 176, 143, 0.45),
    0 14px 26px rgba(65, 78, 44, 0.08);
}

.panel-topline {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}

.eyebrow {
  color: #485b3f;
  font-family: var(--font-display);
  font-size: 17px;
  font-weight: 700;
  letter-spacing: 0.1em;
}

.goal-fraction {
  color: #8b927d;
  font-family: var(--font-display);
  font-size: 15px;
  white-space: nowrap;
}

.goal-fraction strong {
  color: #3f6044;
  font-size: 30px;
  line-height: 1;
  font-weight: 700;
}

.goal-pips {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  margin: 14px 0 0;
}

.goal-pip {
  display: grid;
  flex: 1;
  place-items: center;
  aspect-ratio: 1.35;
  border: 1.5px dashed #c1ccb4;
  border-radius: 13px;
  background: rgba(228, 235, 216, 0.45);
  transition:
    background 0.25s ease,
    border-color 0.25s ease,
    transform 0.25s ease;
}

.goal-pip svg {
  width: 23px;
  height: 23px;
  fill: #b7c5ad;
  transition: fill 0.25s ease;
}

.goal-pip.is-filled {
  border: 1.5px solid #456c4d;
  background: #567c5c;
  box-shadow: 0 3px 0 #3a5a41;
  transform: translateY(-1px);
}

.goal-pip.is-filled svg {
  fill: #fff8df;
}

.goal-track {
  height: 6px;
  margin-top: 14px;
  overflow: hidden;
  border-radius: 999px;
  background: #e3e5d4;
}

.goal-track i {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #7fa272, #4f7655);
  transition: width 0.45s cubic-bezier(0.2, 0.8, 0.3, 1);
}

.recipe-list {
  display: flex;
  flex-direction: column;
  gap: 0;
  margin: 10px 0 0;
  padding: 0;
  list-style: none;
}

.recipe-row {
  padding: 10px 0 9px;
  border-top: 1px dashed rgba(130, 139, 113, 0.28);
}

.recipe-row:first-child {
  border-top: 0;
  padding-top: 6px;
}

.recipe-row:last-child {
  padding-bottom: 0;
}

.recipe-line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 3px 5px;
  color: #46563e;
  font-size: 11.5px;
  line-height: 1.4;
}

.recipe-token {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  white-space: nowrap;
}

.recipe-token em {
  color: #657b5f;
  font-size: 10.5px;
  font-style: normal;
  font-weight: 700;
}

.recipe-token--out {
  color: #3e5d40;
  font-weight: 700;
}

.recipe-plus {
  color: #9a9f8e;
  font-size: 12px;
}

.recipe-arrow {
  margin: 0 2px;
  color: #a3a795;
  font-size: 14px;
  line-height: 1;
}

.tiny-glyph {
  display: inline-grid;
  place-items: center;
  width: 23px;
  height: 23px;
  flex: none;
  border-radius: 7px;
  background: #edf0df;
}

.tiny-glyph :deep(.card-glyph) {
  width: 20px;
  height: 20px;
}

.recipe-foot {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 2px;
  padding-left: 1px;
  color: #999e8d;
  font-size: 10px;
  line-height: 1.5;
}

.recipe-row--growth {
  color: #6d6657;
}

@media (max-width: 1120px) {
  .sidebar {
    gap: 12px;
  }

  .paper-panel {
    padding: 15px 14px 14px;
    border-radius: 20px;
  }

  .recipe-line {
    font-size: 11px;
  }
}

@media (max-width: 840px) {
  .sidebar {
    display: grid;
    grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.3fr);
    align-items: start;
    gap: 14px;
  }

  .paper-panel {
    padding: 18px 18px 16px;
  }
}

@media (max-width: 720px) {
  .sidebar {
    display: flex;
    gap: 14px;
  }

  .paper-panel {
    padding: 15px 14px 14px;
  }
}
</style>
