<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Icon from '../components/Icon.vue'
import ProductCard from '../components/ProductCard.vue'
import { api, img, money, unitPrice, discountPct } from '../api'
import { addToCart, setQty, qtyOf, auth, ui, toast } from '../store'
import { waLink } from '../shared'

const route = useRoute()
const router = useRouter()
const p = ref(null)
const err = ref('')
const active = ref(0)
const qty = ref(1)
const fav = ref(false)
const tab = ref('desc')

async function load() {
  p.value = null; err.value = ''; active.value = 0; qty.value = 1
  try {
    const r = await api.get('/product-details', { id: route.params.id })
    p.value = r.data; fav.value = !!r.data?.is_favorites
    document.title = `${r.data?.name} | صيدلية هيدروجين`
  } catch (e) { err.value = e.message }
}
watch(() => route.params.id, load, { immediate: true })

const images = computed(() => (Array.isArray(p.value?.images) ? p.value.images : [p.value?.images]).filter(Boolean).map(img))
const price = computed(() => unitPrice(p.value))
const pct = computed(() => discountPct(p.value))
const out = computed(() => p.value && Number(p.value.quantity) === 0)
const inCart = computed(() => (p.value ? qtyOf(p.value.id) : 0))
const desc = computed(() => (p.value?.description || '').trim())

async function add() { await addToCart(p.value, qty.value) }
async function buyNow() {
  const ok = await setQty(p.value, inCart.value + qty.value)
  if (!ok) return
  if (auth.isLoggedIn) router.push({ name: 'checkout' })
  else { ui.authNext = 'checkout'; ui.authOpen = true }
}
async function toggleFav() {
  if (!auth.isLoggedIn) { ui.authNext = null; ui.authOpen = true; return }
  try { await api.post('/toggle-favorites', { product_id: p.value.id }); fav.value = !fav.value; toast(fav.value ? 'تمت الإضافة للمفضلة' : 'تمت الإزالة من المفضلة') } catch (e) { toast(e.message) }
}
async function share() {
  const url = location.href
  try { if (navigator.share) await navigator.share({ title: p.value.name, url }); else { await navigator.clipboard.writeText(url); toast('تم نسخ رابط المنتج') } } catch {}
}
const wa = computed(() => p.value ? waLink(`مرحباً، أريد أطلب: ${p.value.name}\n${location.href}`) : '')
</script>

<template>
  <div class="container pd">
    <p v-if="err" class="muted">{{ err }}</p>
    <div v-if="!p && !err" class="top"><div class="skeleton" style="aspect-ratio:1"></div><div class="skeleton" style="height:420px"></div></div>
    <template v-if="p">
      <nav class="crumbs" aria-label="مسار التصفح">
        <RouterLink to="/">الرئيسية</RouterLink><span>/</span>
        <RouterLink v-if="p.category" :to="{ name: 'category', params: { id: p.category.id } }">{{ p.category.name }}</RouterLink><span v-if="p.category">/</span>
        <RouterLink v-if="p.brand" :to="{ name: 'brand', params: { id: p.brand.id } }" dir="ltr">{{ p.brand.name }}</RouterLink>
      </nav>
      <section class="top">
        <div class="gallery">
          <div class="thumbs" v-if="images.length > 1">
            <button v-for="(u, i) in images" :key="i" :class="{ on: i === active }" :aria-label="`صورة ${i + 1}`" @click="active = i"><img :src="u" alt=""></button>
          </div>
          <div class="main-img">
            <img :src="images[active]" :alt="p.name">
            <span v-if="pct" class="badge-sale tag">وفّر {{ pct }}%</span>
          </div>
        </div>

        <div class="info">
          <RouterLink v-if="p.brand" :to="{ name: 'brand', params: { id: p.brand.id } }" class="brand" dir="ltr">{{ p.brand.name }}</RouterLink>
          <h1 dir="auto">{{ p.name }}</h1>
          <div class="prices">
            <span class="now">{{ money(price) }}</span>
            <span v-if="pct" class="old">{{ money(p.price) }}</span>
            <span v-if="pct" class="badge-sale">خصم {{ pct }}%</span>
          </div>
          <span class="stock" :class="{ out }">{{ out ? 'نفذت الكمية حالياً' : 'متوفر — منتج أصلي' }}</span>

          <div class="buy">
            <div class="stepper" aria-label="الكمية">
              <button aria-label="زيادة" @click="qty++"><Icon name="plus" :size="18" /></button>
              <span>{{ qty }}</span>
              <button aria-label="إنقاص" :disabled="qty <= 1" @click="qty--"><Icon name="minus" :size="18" /></button>
            </div>
            <button class="btn add" :disabled="out" @click="add"><Icon name="bag" :size="19" />أضف إلى السلة</button>
            <button class="fav" :class="{ on: fav }" :aria-label="fav ? 'إزالة من المفضلة' : 'أضف للمفضلة'" @click="toggleFav"><Icon name="heart" /></button>
          </div>
          <button class="btn ghost block" :disabled="out" @click="buyNow">اشترِ الآن</button>
          <a v-if="wa" :href="wa" target="_blank" rel="noopener" class="btn ghost block wa"><Icon name="wa" />اطلب مباشرة عبر واتساب</a>
          <p v-if="inCart" class="muted incart">موجود بسلّتك: {{ inCart }}</p>

          <div class="trust">
            <div><Icon name="truck" :size="22" /><b>توصيل لكل العراق</b><span>لباب البيت</span></div>
            <div><Icon name="shield" :size="22" /><b>أصلي 100%</b><span>من الوكيل المعتمد</span></div>
            <div><Icon name="cash" :size="22" /><b>الدفع عند الاستلام</b><span>افحص قبل ما تدفع</span></div>
          </div>

          <div v-if="desc" class="tabs">
            <div role="tablist" class="tl"><button role="tab" :aria-selected="tab === 'desc'" class="on">الوصف والتفاصيل</button></div>
            <p class="desc" dir="auto">{{ desc }}</p>
          </div>
          <button class="share" @click="share"><Icon name="chevL" :size="14" />مشاركة المنتج</button>
        </div>
      </section>

      <section v-if="p.matchedProducts?.length" class="sec">
        <div class="sec-head"><h2>منتجات مشابهة</h2></div>
        <div class="rail"><ProductCard v-for="m in p.matchedProducts" :key="m.id" :p="m" /></div>
      </section>

      <div class="sticky-buy">
        <a v-if="wa" :href="wa" target="_blank" rel="noopener" class="wa-mini" aria-label="اطلب عبر واتساب"><Icon name="wa" :size="22" /></a>
        <button class="btn" :disabled="out" @click="add"><Icon name="bag" :size="18" />أضف إلى السلة — {{ money(price * qty) }}</button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.pd{padding-top:18px}
.crumbs{display:flex;gap:8px;font-size:13px;color:var(--muted);margin-bottom:18px;flex-wrap:wrap}
.top{display:grid;grid-template-columns:1.1fr 1fr;gap:44px;align-items:start}
.gallery{display:flex;gap:14px;position:sticky;top:150px}
.thumbs{display:flex;flex-direction:column;gap:10px}
.thumbs button{width:76px;height:76px;border-radius:14px;border:1px solid var(--line);background:var(--soft);padding:6px}
.thumbs button.on{border-color:var(--brand)}
.thumbs img{width:100%;height:100%;object-fit:contain;mix-blend-mode:multiply}
.main-img{flex:1;position:relative;aspect-ratio:1/1;background:var(--soft);border-radius:28px;display:flex;align-items:center;justify-content:center;overflow:hidden}
.main-img img{width:84%;height:84%;object-fit:contain;mix-blend-mode:multiply}
.tag{position:absolute;top:18px;right:18px}
.info{display:flex;flex-direction:column;gap:16px}
.brand{font-size:13px;letter-spacing:2px;color:var(--muted);text-transform:uppercase;text-align:right}
.info h1{font-size:28px;line-height:1.45}
.prices{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap}
.now{font-size:30px;font-weight:600}
.old{font-size:16px}
.stock{align-self:flex-start;font-size:13px;color:var(--brand);background:var(--tint);padding:5px 12px;border-radius:999px}
.stock.out{color:var(--sale);background:var(--sale-bg)}
.buy{display:flex;gap:10px;align-items:stretch}
.stepper{display:flex;align-items:center;border:1px solid var(--line2);border-radius:999px;height:54px}
.stepper button{width:50px;height:52px;border:0;background:none;display:flex;align-items:center;justify-content:center}
.stepper button:disabled{opacity:.35}
.stepper span{min-width:26px;text-align:center;font-weight:600}
.add{flex:1;min-height:54px;font-size:16px}
.fav{width:54px;height:54px;border-radius:50%;border:1px solid var(--line2);background:#fff;display:flex;align-items:center;justify-content:center;flex:none}
.fav.on{color:var(--sale);border-color:var(--sale)}
.fav.on :deep(svg){fill:currentColor}
.wa{color:#1F4F4B;border-color:#CFE0DC}
.incart{margin:0;font-size:13px}
.trust{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.trust div{background:var(--soft);border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:4px;font-size:13px}
.trust svg{color:var(--brand);margin-bottom:4px}
.trust span{color:var(--muted)}
.tabs{border-top:1px solid var(--line);padding-top:4px}
.tl{display:flex;border-bottom:1px solid var(--line)}
.tl button{border:0;background:none;padding:14px 4px;font-size:15px;font-weight:600;border-bottom:2px solid var(--brand)}
.desc{white-space:pre-line;line-height:1.9;color:#3C4746;font-size:15px}
.share{align-self:flex-start;background:none;border:0;color:var(--muted);font-size:13px;display:flex;gap:4px;align-items:center;padding:0}
.sticky-buy{display:none}
@media (max-width:900px){
  .top{grid-template-columns:1fr;gap:22px}
  .gallery{position:static;flex-direction:column-reverse}
  .thumbs{flex-direction:row;overflow-x:auto}
  .info h1{font-size:21px}
  .now{font-size:24px}
  .trust{gap:8px}.trust div{padding:10px;font-size:11.5px}
}
@media (max-width:760px){
  .buy .add{display:none}
  .sticky-buy{display:flex;gap:10px;position:fixed;z-index:46;left:0;right:0;bottom:0;background:#fff;border-top:1px solid var(--line);padding:10px 14px calc(12px + env(safe-area-inset-bottom))}
  .sticky-buy .btn{flex:1;min-height:52px}
  .wa-mini{width:52px;height:52px;border-radius:50%;border:1px solid #CFE0DC;color:#1F4F4B;display:flex;align-items:center;justify-content:center;flex:none}
}
</style>
