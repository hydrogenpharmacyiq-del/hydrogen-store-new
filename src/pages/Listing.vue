<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ProductCard from '../components/ProductCard.vue'
import Icon from '../components/Icon.vue'
import { api, cached } from '../api'
import { site, loadHome } from '../shared'

const route = useRoute()
const router = useRouter()
const items = ref([])
const total = ref(0)
const page = ref(1)
const last = ref(1)
const loading = ref(false)
const err = ref('')
const subs = ref([])
const brands = ref([])
const showFilters = ref(false)
const priceFrom = ref(route.query.price_from || '')
const priceTo = ref(route.query.price_to || '')
let ticket = 0

const SORTS = [['', 'الأحدث إضافة'], ['saled_times_desc', 'الأكثر مبيعاً'], ['price_asc', 'السعر: من الأقل'], ['price_desc', 'السعر: من الأعلى']]
const q = computed(() => route.query)
const params = computed(() => {
  const p = {}
  if (route.name === 'category') p.category_id = route.params.id
  if (route.name === 'brand') p.brand_id = route.params.id
  if (q.value.has_offer) p.has_offer = 1
  if (q.value.name) p.name = q.value.name
  if (q.value.sub) p.sub_category_id = q.value.sub
  if (q.value.brand && route.name !== 'brand') p.brand_id = q.value.brand
  if (q.value.price_from) p.price_from = q.value.price_from
  if (q.value.price_to) p.price_to = q.value.price_to
  if (q.value.most_selling) p.is_most_selling = 1
  if (q.value.trending) p.is_trending = 1
  if (q.value.beauty) p.is_beauty = 1
  if (q.value.sort) p.sort_by = q.value.sort
  return p
})
const category = computed(() => route.name === 'category' ? site.cats.find((c) => String(c.id) === String(route.params.id)) : null)
const title = computed(() => {
  if (q.value.name) return `نتائج البحث: ${q.value.name}`
  if (category.value) return category.value.name
  if (route.name === 'brand') return items.value[0]?.brand?.name || 'الماركة'
  if (q.value.has_offer) return 'العروض والخصومات'
  if (q.value.most_selling) return 'الأكثر مبيعاً'
  if (q.value.trending) return 'رائج الآن'
  if (q.value.beauty) return 'المكياج والجمال'
  if (q.value.sort === 'date_desc') return 'وصل حديثاً'
  return 'كل المنتجات'
})
const activeCount = computed(() => ['brand', 'price_from', 'price_to', 'has_offer', 'sub'].filter((k) => q.value[k]).length)

async function load(p = 1) {
  const t = ++ticket
  loading.value = true; err.value = ''
  try {
    const r = await api.get('/products', { ...params.value, page: p })
    if (t !== ticket) return
    const d = r.data || []
    items.value = p === 1 ? d : [...items.value, ...d.filter((x) => !items.value.some((y) => y.id === x.id))]
    page.value = p; last.value = r.pagination?.last_page || 1; total.value = r.pagination?.total ?? items.value.length
  } catch (e) { if (t === ticket) err.value = e.message } finally { if (t === ticket) loading.value = false }
}
async function loadSubs() {
  subs.value = []
  if (route.name !== 'category') return
  try { const r = await cached('/categories', { main_category_id: route.params.id, page: 1 }, 1800000); subs.value = r.data || [] } catch {}
}
async function loadBrands() {
  if (brands.value.length) return
  try {
    const first = await cached('/brands', { page: 1 }, 1800000)
    let all = [...(first.data || [])]
    const lp = Math.min(first.pagination?.last_page || 1, 12)
    const rest = await Promise.all(Array.from({ length: lp - 1 }, (_, i) => cached('/brands', { page: i + 2 }, 1800000).catch(() => null)))
    rest.forEach((r) => r && all.push(...(r.data || [])))
    brands.value = all.sort((a, b) => a.name.localeCompare(b.name))
  } catch {}
}
function setQ(patch) {
  const next = { ...route.query, ...patch }
  Object.keys(next).forEach((k) => (next[k] === '' || next[k] == null) && delete next[k])
  router.replace({ query: next })
}
function applyPrice() { setQ({ price_from: priceFrom.value || '', price_to: priceTo.value || '' }) }
function clearAll() { priceFrom.value = ''; priceTo.value = ''; router.replace({ query: q.value.name ? { name: q.value.name } : {} }) }

watch(() => [route.name, route.params.id, JSON.stringify(route.query)], () => { load(1) }, { immediate: true })
watch(() => [route.name, route.params.id], () => { loadSubs() }, { immediate: true })
loadBrands(); if (!site.cats.length) loadHome().catch(() => {})
</script>

<template>
  <div class="container lst">
    <nav class="crumbs" aria-label="مسار التصفح"><RouterLink to="/">الرئيسية</RouterLink><span>/</span><span>{{ title }}</span></nav>
    <div class="head">
      <div>
        <h1>{{ title }}</h1>
        <span class="muted cnt">{{ loading && page === 1 ? 'جاري التحميل…' : `${total} منتج` }}</span>
      </div>
      <div class="tools">
        <button class="chip fbtn" @click="showFilters = !showFilters"><Icon name="filter" :size="16" />الفلاتر<b v-if="activeCount" class="dot">{{ activeCount }}</b></button>
        <label class="sort"><span class="sr">ترتيب حسب</span>
          <select :value="q.sort || ''" @change="setQ({ sort: $event.target.value })"><option v-for="s in SORTS" :key="s[0]" :value="s[0]">{{ s[1] }}</option></select>
          <Icon name="chevD" :size="16" />
        </label>
      </div>
    </div>

    <div v-if="subs.length" class="subs">
      <button class="chip" :class="{ on: !q.sub }" @click="setQ({ sub: '' })">الكل</button>
      <button v-for="s in subs" :key="s.id" class="chip" :class="{ on: String(q.sub) === String(s.id) }" @click="setQ({ sub: s.id })">{{ s.name }}</button>
    </div>

    <div class="layout">
      <aside class="filters" :class="{ open: showFilters }">
        <div class="f-head"><b>الفلاتر</b><button v-if="activeCount" class="lnk" @click="clearAll">مسح الكل</button><button class="x" aria-label="إغلاق" @click="showFilters = false"><Icon name="x" :size="18" /></button></div>
        <label class="toggle"><input type="checkbox" :checked="!!q.has_offer" @change="setQ({ has_offer: $event.target.checked ? 1 : '' })"><span>العروض والخصومات فقط</span></label>
        <div class="fg">
          <b>السعر (د.ع)</b>
          <form class="price" @submit.prevent="applyPrice">
            <label class="sr" for="pf">من</label><input id="pf" v-model="priceFrom" inputmode="numeric" placeholder="من">
            <span>—</span>
            <label class="sr" for="pt">إلى</label><input id="pt" v-model="priceTo" inputmode="numeric" placeholder="إلى">
            <button class="btn soft">تطبيق</button>
          </form>
          <div class="quick">
            <button class="chip" @click="priceFrom = ''; priceTo = 25000; applyPrice()">أقل من 25,000</button>
            <button class="chip" @click="priceFrom = 25000; priceTo = 60000; applyPrice()">25,000 – 60,000</button>
            <button class="chip" @click="priceFrom = 60000; priceTo = ''; applyPrice()">أكثر من 60,000</button>
          </div>
        </div>
        <div v-if="route.name !== 'brand' && brands.length" class="fg">
          <b>الماركة</b>
          <div class="blist">
            <label v-for="b in brands" :key="b.id" class="radio"><input type="radio" name="brand" :checked="String(q.brand) === String(b.id)" @change="setQ({ brand: b.id })"><span dir="ltr">{{ b.name }}</span></label>
          </div>
          <button v-if="q.brand" class="lnk" @click="setQ({ brand: '' })">كل الماركات</button>
        </div>
        <button class="btn block show-sm" @click="showFilters = false">عرض {{ total }} منتج</button>
      </aside>

      <section class="results">
        <p v-if="err" class="muted">{{ err }}</p>
        <div v-if="loading && page === 1" class="grid-products"><div v-for="i in 8" :key="i" class="skeleton" style="aspect-ratio:.72"></div></div>
        <template v-else>
          <div v-if="!items.length" class="empty"><b>ما لكينا منتجات</b><span class="muted">جرّب تغيّر الفلاتر أو كلمة البحث</span><button class="btn ghost" @click="clearAll">مسح الفلاتر</button></div>
          <div v-else class="grid-products"><ProductCard v-for="p in items" :key="p.id" :p="p" /></div>
          <div v-if="page < last" class="more"><button class="btn ghost" :disabled="loading" @click="load(page + 1)">{{ loading ? 'جاري التحميل…' : 'عرض المزيد' }}</button></div>
        </template>
      </section>
    </div>
  </div>
</template>

<style scoped>
.lst{padding-top:20px}
.crumbs{display:flex;gap:8px;font-size:13px;color:var(--muted);margin-bottom:14px}
.head{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap}
.head h1{font-size:28px}
.cnt{font-size:14px}
.tools{display:flex;gap:10px}
.fbtn{display:none}
.dot{background:var(--brand);color:#fff;border-radius:10px;min-width:20px;height:20px;font-size:11px;display:inline-flex;align-items:center;justify-content:center}
.sort{position:relative;display:flex;align-items:center}
.sort select{appearance:none;height:42px;border:1px solid var(--line2);border-radius:999px;padding:0 16px 0 38px;background:#fff;font-size:14px}
.sort svg{position:absolute;left:14px;pointer-events:none;color:var(--muted)}
.subs{display:flex;gap:8px;overflow-x:auto;margin-top:18px;padding-bottom:4px}
.layout{display:grid;grid-template-columns:260px 1fr;gap:28px;margin-top:24px;align-items:start}
.filters{position:sticky;top:150px;display:flex;flex-direction:column;gap:22px;border:1px solid var(--line);border-radius:22px;padding:20px}
.f-head{display:flex;align-items:center;gap:10px}
.f-head b{flex:1;font-family:var(--head);font-weight:500;font-size:17px}
.f-head .x{display:none}
.fg{display:flex;flex-direction:column;gap:12px}
.fg>b{font-size:14px}
.toggle,.radio{display:flex;align-items:center;gap:10px;font-size:14px;cursor:pointer;min-height:32px}
.toggle input,.radio input{width:18px;height:18px;accent-color:var(--brand)}
.toggle{background:var(--sale-bg);color:var(--sale);padding:10px 12px;border-radius:14px;font-weight:500}
.price{display:flex;gap:6px;align-items:center}
.price input{width:0;flex:1;height:42px;border:1px solid var(--line2);border-radius:12px;padding:0 10px;outline:none}
.price .btn{min-height:42px;padding:0 12px;border-radius:12px}
.quick{display:flex;flex-wrap:wrap;gap:6px}
.quick .chip{font-size:12px;min-height:34px;padding:6px 10px}
.blist{max-height:260px;overflow:auto;display:flex;flex-direction:column;gap:2px;padding-inline-end:4px}
.lnk{background:none;border:0;color:var(--brand);font-size:13px;padding:0;align-self:flex-start}
.show-sm{display:none}
.empty{display:flex;flex-direction:column;align-items:center;gap:10px;padding:60px 0;text-align:center}
.more{display:flex;justify-content:center;margin-top:28px}
@media (max-width:900px){
  .layout{grid-template-columns:1fr}
  .fbtn{display:inline-flex}
  .filters{position:fixed;inset:auto 0 0 0;top:auto;z-index:65;background:#fff;border-radius:24px 24px 0 0;max-height:85vh;overflow:auto;transform:translateY(105%);transition:transform .3s;box-shadow:0 -10px 40px rgba(0,0,0,.15);padding-bottom:calc(20px + env(safe-area-inset-bottom))}
  .filters.open{transform:none}
  .f-head .x{display:flex;width:40px;height:40px;border-radius:50%;border:0;background:var(--soft);align-items:center;justify-content:center}
  .show-sm{display:flex}
  .head h1{font-size:22px}
}
</style>
