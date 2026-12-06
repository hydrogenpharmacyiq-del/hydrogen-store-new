<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import ProductCard from '../components/ProductCard.vue'
import Icon from '../components/Icon.vue'
import { site, loadHome } from '../shared'
import { cached, img } from '../api'

const stats = ref(null)
const err = ref('')
onMounted(async () => {
  try { await loadHome() } catch (e) { err.value = e.message }
  try { const r = await cached('/products-statistics', null, 300000); stats.value = r.data || r } catch {}
})
const home = computed(() => site.home)
const slides = computed(() => home.value?.sliderImages || [])
const cur = ref(0)
let timer = null
const go = (d) => { const n = slides.value.length; if (n) cur.value = (cur.value + d + n) % n }
const startAuto = () => { clearInterval(timer); timer = setInterval(() => go(1), 5000) }
watch(() => slides.value.length, (n) => { if (n > 1) startAuto() }, { immediate: true })
onBeforeUnmount(() => clearInterval(timer))
let tx = 0
const ts = (e) => { tx = e.touches[0].clientX }
const te = (e) => { const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 40) { go(d > 0 ? 1 : -1); startAuto() } }
const brandsList = computed(() => (home.value?.mostPopularBrands?.length ? home.value.mostPopularBrands : home.value?.brands) || [])
const slideTo = (s) => (s?.product_id ? { name: 'product', params: { id: s.product_id } } : s?.brand_id ? { name: 'brand', params: { id: s.brand_id } } : s?.category_id ? { name: 'category', params: { id: s.category_id } } : { name: 'products' })
const sections = computed(() => (home.value?.homeCategories || []).map((h) => ({
  ...h, items: (h.products || []).map((x) => x.product).filter(Boolean),
  to: h.brand_id ? { name: 'brand', params: { id: h.brand_id } } : h.category_id ? { name: 'category', params: { id: h.category_id } } : { name: 'products' }
})).filter((h) => h.items.length))
const rails = computed(() => {
  const s = stats.value
  if (!s) return []
  return [
    { key: 'offers', title: 'عروض لفترة محدودة', items: s.offerProducts, to: { name: 'products', query: { has_offer: 1 } } },
    { key: 'new', title: 'وصل حديثاً', items: s.newestProducts, to: { name: 'products', query: { sort: 'date_desc' } } },
    { key: 'best', title: 'الأكثر مبيعاً', items: s.mostSaledProducts, to: { name: 'products', query: { most_selling: 1 } } },
    { key: 'trend', title: 'رائج الآن', items: s.trendingProducts, to: { name: 'products', query: { trending: 1 } } },
    { key: 'beauty', title: 'المكياج والجمال', items: s.beautyProducts, to: { name: 'products', query: { beauty: 1 } } }
  ].filter((r) => r.items?.length)
})
const offersRail = computed(() => rails.value.find((r) => r.key === 'offers'))
const norm = (t) => String(t || '').replace(/[ًٌٍَُِّْـ]/g, '').replace(/[اأإآ]/g, 'ا').replace(/[ةه]/g, 'ه').replace(/[^\p{L}]/gu, '')
const otherRails = computed(() => {
  const taken = new Set(sections.value.map((s) => norm(s.name)))
  return rails.value.filter((r) => r.key !== 'offers' && !taken.has(norm(r.title)))
})
</script>

<template>
  <div class="container">
    <section class="hero" @touchstart.passive="ts" @touchend="te">
      <template v-if="slides.length">
        <RouterLink v-for="(s, i) in slides" :key="s.id || i" :to="slideTo(s)" class="slide" :class="{ on: i === cur }" :aria-hidden="i !== cur">
          <img :src="img(s.image)" :alt="s.brand?.name || 'عرض'" :loading="i ? 'lazy' : 'eager'">
        </RouterLink>
        <RouterLink :to="slideTo(slides[cur])" class="shop"><Icon name="bag" :size="16" />تسوق الآن<span aria-hidden="true">←</span></RouterLink>
        <template v-if="slides.length > 1">
          <button class="arr prev" aria-label="السابق" @click="go(-1); startAuto()"><Icon name="chevR" :size="18" :stroke="2" /></button>
          <button class="arr next" aria-label="التالي" @click="go(1); startAuto()"><Icon name="chevL" :size="18" :stroke="2" /></button>
          <div class="dots"><button v-for="(s, i) in slides" :key="i" :class="{ on: i === cur }" :aria-label="`الشريحة ${i + 1}`" @click="cur = i; startAuto()"></button></div>
        </template>
      </template>
      <div v-else class="slide on skeleton"></div>
    </section>

    <p v-if="err" class="muted">{{ err }}</p>

    <section v-if="brandsList.length" class="sec">
      <div class="sec-head"><h2>العلامات التجارية</h2><RouterLink :to="{ name: 'products' }">عرض الكل</RouterLink></div>
      <div class="brands" :style="{ '--dur': Math.max(brandsList.length * 3, 20) + 's' }">
        <div class="track">
          <template v-for="k in 2" :key="k">
            <RouterLink v-for="b in brandsList" :key="k + '-' + b.id" :to="{ name: 'brand', params: { id: b.id } }" class="brand" :title="b.name" :aria-hidden="k === 2" :tabindex="k === 2 ? -1 : 0">
              <img :src="img(b.img)" :alt="k === 1 ? b.name : ''" loading="lazy">
            </RouterLink>
          </template>
        </div>
      </div>
    </section>

    <section v-if="home?.categories?.length" class="sec">
      <div class="sec-head"><h2>تسوق حسب الفئة</h2><RouterLink :to="{ name: 'products' }">عرض الكل</RouterLink></div>
      <div class="cats">
        <RouterLink v-for="c in home.categories" :key="c.id" :to="{ name: 'category', params: { id: c.id } }" class="cat">
          <img :src="img(c.img)" alt="" loading="lazy"><span>{{ c.name }}</span>
        </RouterLink>
      </div>
    </section>

    <section v-if="offersRail" class="sec">
      <div class="sec-head"><h2>العروض</h2><RouterLink :to="offersRail.to">عرض الكل</RouterLink></div>
      <div class="rail"><ProductCard v-for="p in offersRail.items" :key="p.id" :p="p" /></div>
    </section>

    <section v-for="r in otherRails" :key="r.key" class="sec">
      <div class="sec-head"><h2>{{ r.title }}</h2><RouterLink :to="r.to">عرض الكل</RouterLink></div>
      <div class="rail"><ProductCard v-for="p in r.items" :key="p.id" :p="p" /></div>
    </section>

    <section v-for="s in sections" :key="'h' + s.id" class="sec">
      <RouterLink v-if="s.image?.[0]" :to="s.to" class="banner"><img :src="img(s.image[0])" :alt="s.name" loading="lazy"></RouterLink>
      <div class="sec-head"><h2>{{ s.name }}</h2><RouterLink :to="s.to">عرض الكل</RouterLink></div>
      <div class="rail"><ProductCard v-for="p in s.items" :key="p.id" :p="p" /></div>
    </section>

    <section v-if="home?.cares?.length" class="sec">
      <div class="sec-head"><h2>تسوق حسب احتياجك</h2></div>
      <div class="cats">
        <div v-for="c in home.cares" :key="c.id" class="cat">
          <img :src="img(c.img)" alt="" loading="lazy"><span>{{ c.name }}</span>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hero{position:relative;margin-top:24px;border-radius:28px;overflow:hidden;aspect-ratio:21/8;background:var(--soft);box-shadow:0 8px 28px -10px rgba(20,48,45,.25)}
.slide{position:absolute;inset:0;opacity:0;transition:opacity .6s;pointer-events:none}
.slide.on{opacity:1;pointer-events:auto}
.slide img{width:100%;height:100%;object-fit:cover}
.shop{position:absolute;bottom:22px;left:22px;z-index:2;display:inline-flex;align-items:center;gap:8px;background:#fff;color:var(--brand-d);font-weight:700;font-size:14px;padding:10px 18px;border-radius:999px;box-shadow:0 4px 14px rgba(0,0,0,.12)}
.arr{position:absolute;top:50%;transform:translateY(-50%);z-index:2;width:40px;height:40px;border-radius:50%;border:0;background:rgba(255,255,255,.92);color:var(--brand-d);display:flex;align-items:center;justify-content:center;box-shadow:0 2px 10px rgba(0,0,0,.12)}
.arr.prev{right:14px}.arr.next{left:14px}
.dots{position:absolute;bottom:14px;right:50%;transform:translateX(50%);display:flex;gap:6px;z-index:2}
.dots button{width:7px;height:7px;border-radius:4px;border:0;padding:0;background:rgba(255,255,255,.6);transition:width .2s}
.dots button.on{width:20px;background:#fff}
.brands{overflow:hidden;padding:4px 0;-webkit-mask-image:linear-gradient(to left,transparent,#000 8%,#000 92%,transparent);mask-image:linear-gradient(to left,transparent,#000 8%,#000 92%,transparent)}
.track{display:flex;width:max-content;animation:marquee var(--dur,30s) linear infinite}
.brands:hover .track{animation-play-state:paused}
@keyframes marquee{from{transform:translateX(0)}to{transform:translateX(50%)}}
@media (prefers-reduced-motion:reduce){.track{animation-duration:calc(var(--dur,30s) * 3)}}
.brand{flex:none;width:170px;height:90px;display:flex;align-items:center;justify-content:center;padding:10px 22px}
.brand img{max-width:100%;max-height:56px;object-fit:contain}
.cats{display:grid;grid-auto-flow:column;grid-auto-columns:190px;gap:16px;overflow-x:auto;scrollbar-width:none;padding-bottom:6px}
.cats::-webkit-scrollbar{display:none}
.cat{position:relative;aspect-ratio:5/8;border-radius:16px;overflow:hidden;background:var(--soft);box-shadow:0 2px 8px -2px rgba(20,48,45,.15)}
.cat img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.cat::after{content:'';position:absolute;inset:auto 0 0 0;height:45%;background:linear-gradient(to top,rgba(20,48,45,.75),rgba(20,48,45,0))}
.cat span{position:absolute;z-index:1;bottom:14px;left:8px;right:8px;text-align:center;color:#fff;font-weight:700;font-size:15px}
.banner{display:block;border-radius:24px;overflow:hidden;margin-bottom:28px;background:var(--soft)}
.banner img{width:100%;aspect-ratio:21/7;object-fit:cover}
@media (max-width:760px){
  .hero{margin-top:12px;border-radius:20px;aspect-ratio:16/9}
  .shop{bottom:14px;left:14px;font-size:12px;padding:7px 13px}
  .arr{width:30px;height:30px}.arr.prev{right:8px}.arr.next{left:8px}
  .dots{bottom:8px}
  .brand{width:110px;height:60px;padding:8px 14px}
  .cats{grid-auto-columns:116px;gap:10px;margin:0 -16px;padding:0 16px 6px}
  .cat{border-radius:14px}
  .cat span{font-size:12.5px;bottom:10px}
  .banner{border-radius:18px;margin-bottom:22px}
  .banner img{aspect-ratio:16/8}
}
</style>
