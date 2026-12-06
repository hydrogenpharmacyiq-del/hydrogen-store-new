<script setup>
import { computed } from 'vue'
import Icon from './Icon.vue'
import { firstImage, money, unitPrice, discountPct } from '../api'
import { addToCart, setQty, qtyOf, cart } from '../store'

const props = defineProps({ p: { type: Object, required: true } })
const price = computed(() => unitPrice(props.p))
const pct = computed(() => discountPct(props.p))
const qty = computed(() => qtyOf(props.p.id))
const out = computed(() => Number(props.p.quantity) === 0)
const busy = computed(() => cart.busyId === props.p.id)
</script>

<template>
  <article class="card">
    <RouterLink :to="{ name: 'product', params: { id: p.id } }" class="media">
      <img :src="firstImage(p)" :alt="p.name" loading="lazy">
      <span v-if="pct" class="badge-sale tag">وفّر {{ pct }}%</span>
      <span v-if="out" class="tag oos">نفذت الكمية</span>
    </RouterLink>
    <div class="body">
      <span v-if="p.brand" class="brand" dir="ltr">{{ p.brand.name }}</span>
      <RouterLink :to="{ name: 'product', params: { id: p.id } }" class="name" dir="auto">{{ p.name }}</RouterLink>
    </div>
    <div class="foot">
      <span class="pr">
        <span class="price">{{ money(price) }}</span>
        <span v-if="pct" class="old">{{ money(p.price) }}</span>
      </span>
      <div v-if="qty" class="stepper" :class="{ busy }">
        <button aria-label="زيادة" @click="setQty(p, qty + 1)"><Icon name="plus" :size="15" /></button>
        <span>{{ qty }}</span>
        <button aria-label="إنقاص" @click="setQty(p, qty - 1)"><Icon :name="qty === 1 ? 'trash' : 'minus'" :size="15" /></button>
      </div>
      <button v-else class="add" :disabled="out || busy" aria-label="أضف إلى السلة" @click="addToCart(p)"><Icon name="plus" :size="18" :stroke="2" /></button>
    </div>
  </article>
</template>

<style scoped>
.card{border:1px solid var(--line);border-radius:var(--r);padding:10px;display:flex;flex-direction:column;gap:10px;background:#fff;transition:border-color .15s, box-shadow .15s;min-width:0}
.card:hover{border-color:#CFE0DC;box-shadow:0 6px 20px rgba(31,42,42,.05)}
.media{position:relative;aspect-ratio:1/1;background:var(--soft);border-radius:14px;overflow:hidden;display:flex;align-items:center;justify-content:center}
.media img{width:100%;height:100%;object-fit:contain;mix-blend-mode:multiply;transition:transform .3s}
.card:hover .media img{transform:scale(1.04)}
.tag{position:absolute;top:10px;right:10px}
.oos{background:#fff;color:var(--muted);font-size:12px;padding:4px 10px;border-radius:999px}
.body{display:flex;flex-direction:column;gap:4px;padding:0 4px;flex:1}
.brand{font-size:11px;letter-spacing:1.2px;color:var(--muted);text-align:right;text-transform:uppercase}
.name{font-size:13.5px;line-height:1.5;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:40px}
.foot{display:flex;justify-content:space-between;align-items:center;padding:0 4px 2px;gap:6px}
.pr{display:flex;flex-direction:column}
.price{font-size:15px}
.add{width:42px;height:42px;border-radius:50%;border:0;background:var(--tint);color:var(--brand);display:flex;align-items:center;justify-content:center;flex:none}
.add:hover{background:var(--brand);color:#fff}
.add[disabled]{opacity:.4}
.stepper{display:flex;align-items:center;border:1px solid var(--line2);border-radius:999px;height:40px}
.stepper button{width:36px;height:38px;border:0;background:none;display:flex;align-items:center;justify-content:center}
.stepper span{min-width:18px;text-align:center;font-weight:600;font-size:14px}
.stepper.busy{opacity:.5;pointer-events:none}
@media (max-width:760px){.foot{flex-wrap:wrap}.card{padding:8px;gap:8px}.name{font-size:12.5px}.price{font-size:14px}.add{width:38px;height:38px}}
</style>
