<script setup>
import { computed } from 'vue'
import Icon from './Icon.vue'
import { firstImage, num, unitPrice, discountPct } from '../api'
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
    <div class="tags">
      <span v-if="pct" class="tag sale">-{{ pct }}%</span>
      <span v-if="out" class="tag oos">نفذت الكمية</span>
    </div>
    <RouterLink :to="{ name: 'product', params: { id: p.id } }" class="link">
      <span class="media"><img :src="firstImage(p)" :alt="p.name" loading="lazy"></span>
      <span class="body">
        <span class="brand">{{ p.brand?.name || '' }}</span>
        <span class="name">{{ p.name }}</span>
      </span>
    </RouterLink>
    <div class="foot">
      <span class="pr">
        <span class="price">{{ num(price) }}<small> د.ع</small></span>
        <span v-if="pct" class="old">{{ num(p.price) }}</span>
      </span>
      <div v-if="qty" class="stepper" :class="{ busy }">
        <button aria-label="زيادة" @click="setQty(p, qty + 1)"><Icon name="plus" :size="14" :stroke="2" /></button>
        <span>{{ qty }}</span>
        <button aria-label="إنقاص" @click="setQty(p, qty - 1)"><Icon :name="qty === 1 ? 'trash' : 'minus'" :size="14" :stroke="2" /></button>
      </div>
      <button v-else class="add" :disabled="out || busy" aria-label="أضف إلى السلة" @click="addToCart(p)"><Icon name="bag" :size="17" :stroke="1.9" /></button>
    </div>
  </article>
</template>

<style scoped>
.card{position:relative;display:flex;flex-direction:column;overflow:hidden;border-radius:16px;border:1px solid var(--line);background:#fff;box-shadow:0 2px 8px -2px rgba(20,48,45,.12);transition:transform .2s;min-width:0;height:100%;padding-bottom:12px}
.card:hover{transform:translateY(-2px)}
.tags{position:absolute;top:12px;right:8px;z-index:2;display:flex;flex-direction:column;gap:6px}
.tag{font-size:11px;font-weight:700;padding:3px 9px;border-radius:999px}
.sale{background:var(--sale);color:#fff}
.oos{background:#fff;color:var(--muted);border:1px solid var(--line)}
.link{display:flex;flex-direction:column;flex:1}
.media{position:relative;display:block;aspect-ratio:1/1;overflow:hidden;background:#fff}
.media img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.body{display:flex;flex-direction:column;gap:2px;padding:12px 16px 0;flex:1}
.brand{min-height:18px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.4px;color:var(--brand);opacity:.7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:start}
.name{font-size:16px;font-weight:700;line-height:1.35;min-height:44px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;color:var(--ink)}
.foot{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:10px 16px 0}
.pr{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap;min-width:0}
.price{font-weight:700;font-size:18px;color:var(--brand-d);white-space:nowrap}
.price small{font-size:14px;font-weight:600;color:var(--brand-d)}
.old{font-size:12px;color:var(--muted);text-decoration:line-through}
.add{width:36px;height:36px;border-radius:50%;border:0;background:var(--tint);color:var(--brand-d);display:flex;align-items:center;justify-content:center;flex:none}
.add:hover{background:var(--brand);color:#fff}
.add[disabled]{opacity:.4}
.stepper{display:flex;align-items:center;border:1px solid var(--line2);border-radius:999px;height:34px;flex:none}
.stepper button{width:30px;height:32px;border:0;background:none;display:flex;align-items:center;justify-content:center}
.stepper span{min-width:16px;text-align:center;font-weight:700;font-size:13px}
.stepper.busy{opacity:.5;pointer-events:none}
@media (max-width:760px){
  .card{border-radius:16px;padding-bottom:9px}
  .body{padding:8px 10px 0}
  .brand{font-size:9.5px;min-height:14px}
  .name{font-size:12px;min-height:32px}
  .foot{padding:8px 10px 0}
  .price{font-size:14px}.price small{font-size:11px}
  .old{font-size:10.5px}
  .add{width:30px;height:30px}
  .stepper{height:30px}.stepper button{width:24px;height:28px}
}
</style>
