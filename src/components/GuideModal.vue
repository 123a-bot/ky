<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { WIN_POPULATION } from '../game/content'
import { formatTime, game } from '../game/village'
import CardGlyph from './CardGlyph.vue'

const props = withDefaults(
  defineProps<{
    intro?: boolean
  }>(),
  { intro: true },
)

const emit = defineEmits<{
  (event: 'start'): void
  (event: 'close'): void
}>()

const primaryButton = ref<HTMLButtonElement | null>(null)

function close(): void {
  emit('close')
}

function primaryAction(): void {
  if (props.intro) emit('start')
  else close()
}

function onBackdropClick(): void {
  close()
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.stopPropagation()
    close()
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  void nextTick(() => primaryButton.value?.focus())
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <Teleport to="body">
    <div class="modal-backdrop guide-backdrop" role="presentation" @click.self="onBackdropClick">
      <section
        class="dialog guide-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="开始游戏"
      >
        <button
          class="guide-close"
          type="button"
          aria-label="返回游戏地图"
          title="返回游戏地图"
          @click="close"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>

        <div class="guide-stack" aria-hidden="true">
          <span class="guide-mini guide-mini--green"><CardGlyph type="villager" /></span>
          <span class="guide-join">＋</span>
          <span class="guide-mini guide-mini--yellow"><CardGlyph type="potato" /></span>
          <span class="guide-join">＋</span>
          <span class="guide-mini guide-mini--sand"><CardGlyph type="land" /></span>
          <span class="guide-arrow">→</span>
          <span class="guide-mini guide-mini--gold">
            <CardGlyph type="potato" />
          </span>
        </div>

        <ol class="guide-steps">
          <li>
            <span class="step-no">1</span>
            <div>
              <h3>拖一拖，把牌叠在一起</h3>
              <p>任何卡牌都可以叠在一起：拖动，或先点一张、再点另一张。村民＋土豆＋土地会一直自动种，每 6 秒多收 1 个土豆。</p>
            </div>
          </li>
          <li>
            <span class="step-no">2</span>
            <div>
              <h3>点商人，做点小买卖</h3>
              <p>卖土豆换金币，再买新村民、篝火和树。村民＋树砍出木材，3 份木材＋村民就能盖新房子；篝火可以一次叠多个土豆自动烤。</p>
            </div>
          </li>
          <li>
            <span class="step-no">3</span>
            <div>
              <h3>添丁进口，把小村过热闹</h3>
              <p>每栋房子有 2 张床：把两位成年村民和房子叠在一起，有空床就会自动迎来幼儿，住满为止；15 秒后幼儿长成成年村民。<strong>成年村民到 {{ WIN_POPULATION }} 位，就通关啦。</strong></p>
            </div>
          </li>
        </ol>

        <footer class="guide-footer">
          <p v-if="intro" class="guide-best">
            <template v-if="game.bestTimeMs !== null">
              你的最佳用时：<strong>{{ formatTime(game.bestTimeMs) }}</strong>
            </template>
            <template v-else>一局大约 2～4 分钟，慢慢玩。</template>
          </p>
          <p v-else class="guide-best">小提示：想重新开始时，点右上角的“重开”。</p>

          <button
            ref="primaryButton"
            class="btn btn-primary guide-primary"
            type="button"
            @click="primaryAction"
          >
            <template v-if="intro">
              开始叠牌
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 12h15M13 6l6 6-6 6" />
              </svg>
            </template>
            <template v-else>回去继续</template>
          </button>
        </footer>
      </section>
    </div>
  </Teleport>
</template>

<style scoped>
.guide-backdrop {
  background:
    radial-gradient(circle at 50% 42%, rgba(255, 244, 200, 0.12), transparent 48%),
    rgba(35, 49, 31, 0.55);
}

.guide-dialog {
  position: relative;
  width: min(720px, 100%);
  padding: clamp(24px, 4vw, 42px);
  background:
    radial-gradient(circle at 92% 0%, rgba(255, 225, 151, 0.62), transparent 33%),
    radial-gradient(circle at 0% 100%, rgba(199, 222, 173, 0.5), transparent 34%),
    #fffaf0;
}

.guide-close {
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
}

.guide-close:hover {
  background: #fff;
}

.guide-close svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
}

.guide-stack {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  margin: 0 0 20px;
  padding: 13px 8px;
  border-top: 1px dashed rgba(133, 130, 103, 0.28);
  border-bottom: 1px dashed rgba(133, 130, 103, 0.28);
  background: rgba(246, 242, 223, 0.55);
  border-radius: 16px;
}

.guide-mini {
  position: relative;
  display: grid;
  place-items: center;
  width: 54px;
  height: 64px;
  border: 1px solid rgba(107, 111, 80, 0.14);
  border-radius: 12px;
  box-shadow: 0 2px 0 rgba(125, 110, 75, 0.16);
}

.guide-mini :deep(.card-glyph) {
  width: 48px;
  height: 48px;
}

.guide-mini--green {
  background: #deebd5;
  transform: rotate(-5deg);
}

.guide-mini--yellow {
  background: #f7e8ba;
  transform: rotate(2deg);
}

.guide-mini--sand {
  background: #efdfc6;
  transform: rotate(-2deg);
}

.guide-mini--gold {
  background: #f7e3b3;
  transform: rotate(3deg);
}

.guide-mini--gold b {
  position: absolute;
  right: 2px;
  bottom: 1px;
  padding: 0 4px;
  border-radius: 999px;
  background: rgba(58, 76, 44, 0.82);
  color: #fff8df;
  font-size: 9px;
  line-height: 1.55;
}

.guide-join {
  color: #a5a48f;
  font-size: 14px;
}

.guide-arrow {
  margin: 0 4px;
  color: #6e8a5c;
  font-family: var(--font-display);
  font-size: 24px;
  line-height: 1;
}

.guide-steps {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.guide-steps li {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.step-no {
  display: grid;
  flex: none;
  place-items: center;
  width: 25px;
  height: 25px;
  margin-top: 1px;
  border-radius: 50%;
  background: #4f7355;
  color: #fffbe9;
  font-family: var(--font-display);
  font-size: 15px;
  font-weight: 700;
  box-shadow: 0 2px 0 #39543d;
}

.guide-steps h3 {
  margin: 0;
  color: #3f5238;
  font-size: 14.5px;
  font-weight: 700;
  line-height: 1.5;
}

.guide-steps p {
  margin: 2px 0 0;
  color: #7b8270;
  font-size: 12.5px;
  line-height: 1.7;
}

.guide-steps strong {
  color: #986323;
  font-weight: 700;
}

.guide-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  margin-top: 20px;
}

.guide-best {
  margin: 0;
  color: #8e8f7c;
  font-size: 11.5px;
  line-height: 1.5;
}

.guide-best strong {
  color: #8a5f1f;
  font-size: 13px;
}

.guide-primary svg {
  width: 17px;
  height: 17px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

@media (max-width: 560px) {
  .guide-stack {
    gap: 2px;
    margin: 16px 0;
  }

  .guide-mini {
    width: 42px;
    height: 52px;
    border-radius: 9px;
  }

  .guide-mini :deep(.card-glyph) {
    width: 38px;
    height: 38px;
  }

  .guide-join {
    font-size: 11px;
  }

  .guide-footer {
    align-items: stretch;
    flex-direction: column;
  }

  .guide-primary {
    width: 100%;
  }
}
</style>
