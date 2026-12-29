<script setup lang="ts">
import { computed } from 'vue'
import { CARD_DEFS } from '../game/content'
import type { CardInstance } from '../game/types'
import CardGlyph from './CardGlyph.vue'

const props = defineProps<{
  card: CardInstance
}>()

const def = computed(() => CARD_DEFS[props.card.type])
</script>

<template>
  <article class="game-card" :class="`tone-${card.type}`">
    <div class="card-art">
      <CardGlyph :type="card.type" />
    </div>
    <div class="card-text">
      <h3>{{ def.name }}</h3>
    </div>
  </article>
</template>

<style scoped>
.game-card {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 132px;
  height: 158px;
  padding: 7px 7px 8px;
  border: 1px solid var(--card-line);
  border-radius: 18px;
  background: #fffaf0;
  box-shadow:
    0 2px 0 rgba(102, 80, 48, 0.22),
    0 9px 16px rgba(53, 66, 35, 0.11);
  user-select: none;
  -webkit-user-select: none;
}

.game-card::after {
  content: '';
  position: absolute;
  top: 8px;
  right: 9px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--dot, #c4b38f);
  opacity: 0.6;
  z-index: 1;
}

.card-art {
  display: grid;
  place-items: center;
  height: 103px;
  flex: none;
  padding: 5px;
  border-radius: 12px;
  background:
    radial-gradient(circle at 72% 20%, rgba(255, 255, 255, 0.8), transparent 35%),
    var(--tint);
  overflow: hidden;
}

.card-art :deep(.card-glyph) {
  width: 91px;
  height: 91px;
}

.card-text {
  padding-top: 6px;
  text-align: center;
}

.card-text h3 {
  margin: 0;
  color: #34412e;
  font-family: var(--font-display);
  font-size: 22px;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: 0.08em;
  white-space: nowrap;
}

.tone-villager {
  --tint: #dcebd3;
  --card-line: #b7cdae;
  --dot: #6e966c;
}

.tone-child {
  --tint: #fae1d8;
  --card-line: #e4bfb3;
  --dot: #da9488;
}

.tone-potato {
  --tint: #f7e8bb;
  --card-line: #dfcd94;
  --dot: #cfa052;
}

.tone-bakedPotato {
  --tint: #f7dfad;
  --card-line: #dfc188;
  --dot: #c08742;
}

.tone-land {
  --tint: #efdfc6;
  --card-line: #d6bea0;
  --dot: #ac835a;
}

.tone-tree {
  --tint: #d4e7c9;
  --card-line: #aecaa4;
  --dot: #6b9668;
}

.tone-wood {
  --tint: #eed9bb;
  --card-line: #d8bd98;
  --dot: #b28a5c;
}

.tone-house {
  --tint: #f6dace;
  --card-line: #dfb8a8;
  --dot: #c77255;
}

.tone-campfire {
  --tint: #fee7ca;
  --card-line: #ebc69c;
  --dot: #e28c49;
}

.tone-merchant {
  --tint: #dce8ec;
  --card-line: #b6cdd4;
  --dot: #6e98a3;
}
</style>
