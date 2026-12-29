<script setup lang="ts">
import type { CardType } from '../game/types'

defineProps<{
  type: CardType
}>()
</script>

<template>
  <svg class="card-glyph" viewBox="0 0 64 64" aria-hidden="true">
    <g v-if="type === 'villager'">
      <ellipse cx="32" cy="61" rx="21" ry="4" fill="#476d51" opacity="0.16" />
      <path d="M15 61c0-13 6-22 17-22s17 9 17 22Z" fill="#557f62" />
      <path d="M24 40c2 3 5 5 8 5s6-2 8-5v8c-3 2-13 2-16 0Z" fill="#f4d5ae" />
      <circle cx="18.6" cy="33" r="2.3" fill="#efbf93" />
      <circle cx="45.4" cy="33" r="2.3" fill="#efbf93" />
      <circle cx="32" cy="32" r="12.5" fill="#f6cfa7" />
      <path d="M18 24c0-8 6-14 14-14s14 6 14 14Z" fill="#edc45f" />
      <ellipse cx="32" cy="24" rx="22" ry="5.5" fill="#f2ce70" />
      <path d="M21 23c5 2 17 2 22 0" fill="none" stroke="#c69a42" stroke-width="1.8" stroke-linecap="round" />
      <circle cx="27.2" cy="33.3" r="1.5" fill="#41352a" />
      <circle cx="36.8" cy="33.3" r="1.5" fill="#41352a" />
      <path d="M28.5 37.8c2 2.2 5 2.2 7 0" fill="none" stroke="#9e5c45" stroke-width="1.8" stroke-linecap="round" />
      <circle cx="23.6" cy="37.2" r="2.1" fill="#ec9f8a" opacity="0.65" />
      <circle cx="40.4" cy="37.2" r="2.1" fill="#ec9f8a" opacity="0.65" />
      <path d="M28 46v6M36 46v6" stroke="#f7e2bf" stroke-width="2" stroke-linecap="round" opacity="0.8" />
    </g>

    <g v-else-if="type === 'child'">
      <ellipse cx="32" cy="61" rx="16" ry="3.5" fill="#7c5c43" opacity="0.14" />
      <path d="M19 61c0-12 5-19 13-19s13 7 13 19Z" fill="#eab55b" />
      <path d="M27 47c3 2 7 2 10 0" fill="none" stroke="#f8e4aa" stroke-width="2.5" stroke-linecap="round" />
      <circle cx="32" cy="31" r="12" fill="#f8d5b5" />
      <path d="M31 19c1-5 5-8 9-6-3 1-4 3-4 6" fill="none" stroke="#9a6a44" stroke-width="3.2" stroke-linecap="round" />
      <circle cx="27.6" cy="32" r="1.7" fill="#41352a" />
      <circle cx="36.4" cy="32" r="1.7" fill="#41352a" />
      <path d="M29 37.5c1.8 1.8 4.2 1.8 6 0" fill="none" stroke="#9e5c45" stroke-width="1.7" stroke-linecap="round" />
      <circle cx="23.5" cy="36.4" r="2.2" fill="#ed9f8a" opacity="0.65" />
      <circle cx="40.5" cy="36.4" r="2.2" fill="#ed9f8a" opacity="0.65" />
      <circle cx="32" cy="51" r="3" fill="#fff4cf" />
    </g>

    <g v-else-if="type === 'potato'">
      <ellipse cx="32" cy="56" rx="22" ry="3.5" fill="#a17b45" opacity="0.15" />
      <path d="M31 22c-3-5-2-9 1-12 2 3 2 8 1 12Z" fill="#7fa162" />
      <path d="M33 21c4-5 9-6 13-4-3 4-8 6-13 5Z" fill="#92b171" />
      <path d="M13 39c0-13 8-22 20-22 12 0 19 9 19 21 0 12-8 19-19 20-12 1-20-7-20-19Z" fill="#d9a35b" />
      <path d="M17 44c4 8 10 11 18 10" fill="none" stroke="#b98342" stroke-width="2.5" stroke-linecap="round" opacity="0.4" />
      <ellipse cx="22" cy="30" rx="4" ry="2.5" fill="#e7b873" opacity="0.7" />
      <circle cx="26" cy="39" r="1.6" fill="#44372b" />
      <circle cx="39" cy="39" r="1.6" fill="#44372b" />
      <path d="M29 43.5c2 2.6 5 2.6 7 0" fill="none" stroke="#8f5d33" stroke-width="1.8" stroke-linecap="round" />
      <circle cx="22.5" cy="43" r="2.2" fill="#ed9f80" opacity="0.65" />
      <circle cx="42.5" cy="43" r="2.2" fill="#ed9f80" opacity="0.65" />
      <g fill="#b98243" opacity="0.5">
        <circle cx="19" cy="36" r="1" />
        <circle cx="43" cy="31" r="1.2" />
        <circle cx="45" cy="44" r="1" />
        <circle cx="33" cy="49" r="1" />
      </g>
    </g>

    <g v-else-if="type === 'bakedPotato'">
      <path d="M22 16c-3-4-1-8 1-10M32 13c-2-4 0-7 2-9M42 16c-2-3 0-6 2-8" fill="none" stroke="#fff8e6" stroke-width="2.4" stroke-linecap="round" opacity="0.85" />
      <ellipse cx="32" cy="56" rx="21" ry="3.5" fill="#99713a" opacity="0.15" />
      <path d="M13 42c-2-12 7-23 19-23 13 0 20 10 19 22-1 11-9 17-20 17-11 0-17-6-18-16Z" fill="#bd8744" />
      <path d="M19 39c1-9 9-15 18-15 7 0 12 3 15 9" fill="none" stroke="#e2b06c" stroke-width="3" stroke-linecap="round" opacity="0.65" />
      <rect x="24" y="29" width="14" height="9" rx="2.5" transform="rotate(-7 31 33.5)" fill="#ffe07c" />
      <circle cx="27.5" cy="42" r="1.5" fill="#45372b" />
      <circle cx="38.5" cy="42" r="1.5" fill="#45372b" />
      <path d="M29.5 46.5c2 2 5 2 7 0" fill="none" stroke="#7f552e" stroke-width="1.8" stroke-linecap="round" />
      <circle cx="23.5" cy="46" r="2.1" fill="#ed9f80" opacity="0.55" />
      <circle cx="42.5" cy="46" r="2.1" fill="#ed9f80" opacity="0.55" />
    </g>

    <g v-else-if="type === 'land'">
      <ellipse cx="32" cy="57" rx="25" ry="4" fill="#846343" opacity="0.14" />
      <path d="M31 35c0-6 0-9 0-12" fill="none" stroke="#6a9058" stroke-width="2.4" stroke-linecap="round" />
      <path d="M31 28c-6-1-9-4-10-9 6 0 10 3 10 9Z" fill="#7ea567" />
      <path d="M31 26c5-2 9-5 10-10-5 0-9 3-10 10Z" fill="#93b478" />
      <rect x="7" y="34" width="50" height="21" rx="10.5" fill="#b2845a" />
      <path d="M12 46c9 10 31 10 40 0v4c-3 5-10 7-20 7s-17-2-20-7Z" fill="#986d47" />
      <path d="M12 42c11-4 29-4 40 0" fill="none" stroke="#946a45" stroke-width="2" stroke-linecap="round" opacity="0.7" />
      <path d="M24 48c5-2 11-2 16 0" fill="none" stroke="#c49a70" stroke-width="2" stroke-linecap="round" opacity="0.5" />
      <g fill="#fff4d5" opacity="0.8">
        <circle cx="16" cy="51" r="1.2" />
        <circle cx="49" cy="50" r="1.2" />
      </g>
    </g>

    <g v-else-if="type === 'tree'">
      <ellipse cx="32" cy="58" rx="21" ry="3.5" fill="#87643f" opacity="0.15" />
      <rect x="28" y="35" width="8" height="24" rx="3.5" fill="#9a6945" />
      <path d="M32 45c-5-2-8-5-9-10 5 1 8 4 9 8Z" fill="#76a06c" />
      <path d="M32 42c4-2 7-5 8-9-4 1-7 4-8 8Z" fill="#8bb37e" />
      <circle cx="20" cy="34" r="10" fill="#7fa777" />
      <circle cx="44" cy="34" r="10" fill="#6c9869" />
      <circle cx="32" cy="23" r="15" fill="#77a36f" />
      <path d="M23 20c3-5 8-8 13-8" fill="none" stroke="#9cc28f" stroke-width="2.6" stroke-linecap="round" opacity="0.8" />
      <g fill="#f1c864">
        <circle cx="21" cy="28" r="1.6" />
        <circle cx="41" cy="22" r="1.4" />
        <circle cx="38" cy="40" r="1.5" />
        <circle cx="27" cy="44" r="1.2" />
      </g>
    </g>

    <g v-else-if="type === 'wood'">
      <ellipse cx="32" cy="57" rx="24" ry="4" fill="#87613b" opacity="0.16" />
      <rect x="14" y="18" width="36" height="13" rx="6.5" fill="#d7a972" />
      <ellipse cx="49" cy="24.5" rx="5" ry="6.5" fill="#f0ca94" />
      <ellipse cx="49" cy="24.5" rx="2.2" ry="3.8" fill="none" stroke="#bd8953" stroke-width="1.4" />
      <path d="M19 22c7 1.6 14 1.6 21 0" fill="none" stroke="#e7bd8a" stroke-width="1.5" stroke-linecap="round" opacity="0.8" />
      <rect x="9" y="33" width="38" height="13" rx="6.5" fill="#c59461" />
      <ellipse cx="46" cy="39.5" rx="5" ry="6.5" fill="#eabf89" />
      <ellipse cx="46" cy="39.5" rx="2.2" ry="3.8" fill="none" stroke="#ad7a47" stroke-width="1.4" />
      <path d="M14 37c7 1.6 14 1.6 21 0" fill="none" stroke="#d8aa78" stroke-width="1.5" stroke-linecap="round" opacity="0.8" />
      <rect x="17" y="47" width="36" height="12" rx="6" fill="#b98755" />
      <ellipse cx="52" cy="53" rx="4.5" ry="6" fill="#e5b883" />
      <ellipse cx="52" cy="53" rx="2" ry="3.4" fill="none" stroke="#a47443" stroke-width="1.3" />
      <path d="M22 50.5c6 1.4 13 1.4 20 0" fill="none" stroke="#cda06e" stroke-width="1.5" stroke-linecap="round" opacity="0.8" />
    </g>

    <g v-else-if="type === 'house'">
      <ellipse cx="32" cy="58" rx="24" ry="3.5" fill="#8d6e4b" opacity="0.15" />
      <rect x="41" y="14" width="6" height="14" rx="1.5" fill="#a9523a" />
      <circle cx="46" cy="11" r="3" fill="#fff9e5" opacity="0.75" />
      <circle cx="51" cy="7" r="2.2" fill="#fff9e5" opacity="0.55" />
      <path d="M8 33 32 10l24 23v2H8Z" fill="#cd6b4b" />
      <path d="M13 31 32 13l19 18" fill="none" stroke="#e28a66" stroke-width="2.2" stroke-linecap="round" opacity="0.65" />
      <rect x="14" y="34" width="36" height="22" rx="3" fill="#f9e6c7" />
      <rect x="18" y="39" width="6" height="7" rx="1.5" fill="#b9d7d2" />
      <path d="M21 39v7M18 42.5h6" stroke="#fffaf0" stroke-width="1" />
      <rect x="27" y="41" width="10" height="15" rx="2.5" fill="#9b6748" />
      <circle cx="34" cy="49" r="1" fill="#f8d680" />
      <rect x="14" y="55" width="36" height="2.5" rx="1.2" fill="#d9bc96" />
    </g>

    <g v-else-if="type === 'campfire'">
      <ellipse cx="32" cy="57" rx="23" ry="4" fill="#8a5d3d" opacity="0.14" />
      <g fill="#8f603c">
        <rect x="8" y="48" width="48" height="7" rx="3.5" transform="rotate(10 32 51)" />
        <rect x="8" y="48" width="48" height="7" rx="3.5" transform="rotate(-10 32 51)" fill="#a16f47" />
      </g>
      <path d="M32 8c4 8 13 13 13 25 0 10-6 17-13 17S19 43 19 33c0-6 3-10 6-14 0 5 2 7 4 9 0-7 0-14 3-20Z" fill="#ee8c3e" />
      <path d="M32 25c4 6 8 10 7 16-1 5-3 8-7 8s-7-3-7-8c0-4 2-6 4-10 1 2 1 4 3 5 0-4 0-7 0-11Z" fill="#ffd467" />
      <circle cx="22" cy="19" r="1.7" fill="#efab55" />
      <circle cx="44" cy="22" r="1.4" fill="#efab55" />
      <circle cx="46" cy="13" r="1.1" fill="#efab55" />
    </g>

    <g v-else-if="type === 'merchant'">
      <ellipse cx="32" cy="60" rx="25" ry="3.5" fill="#4d6174" opacity="0.14" />
      <rect x="12" y="23" width="4" height="29" rx="2" fill="#8e6b49" />
      <rect x="48" y="23" width="4" height="29" rx="2" fill="#8e6b49" />
      <path d="M7 24 14 9h36l7 15Z" fill="#f7ecd2" />
      <path d="M14 9h8l-4.5 15H7Z" fill="#d96d51" />
      <path d="M30 9h8l1 15H26.5Z" fill="#d96d51" />
      <path d="M46 9h4l7 15H47Z" fill="#d96d51" />
      <path d="M7 24h50v3H7Z" fill="#c8b08a" opacity="0.55" />
      <circle cx="32" cy="37" r="6" fill="#f3d06d" stroke="#b7892f" stroke-width="1.5" />
      <path d="M32 33.8v6.4M29.4 36.2h5.2" fill="none" stroke="#a5792e" stroke-width="1.4" stroke-linecap="round" />
      <circle cx="18.5" cy="42" r="5" fill="#e6b35b" />
      <circle cx="45.5" cy="42" r="5" fill="#e4a34c" />
      <rect x="8" y="46" width="48" height="10" rx="4" fill="#9a704c" />
      <rect x="10" y="44" width="44" height="4" rx="2" fill="#c2956a" />
    </g>
  </svg>
</template>

<style scoped>
.card-glyph {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}
</style>
