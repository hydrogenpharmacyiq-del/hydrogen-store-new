<script setup>
import { ref, computed, onMounted } from 'vue'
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
const slide = computed(() => home.value?.sliderImages?.[0])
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
    <section class="hero">
      <div class="hero-txt">
        <span class="pill">وكلاء معتمدون لأشهر الماركات العالمية</span>
        <h1>عناية أصلية لبشرتك وشعرك،<br>تصلك أينما كنت في العراق</h1>
        <p class="muted">منتجات العناية بالبشرة والشعر والمكملات من ماركات موثوقة، مع الدفع عند الاستلام.</p>
        <div class="hero-cta">
          <RouterLink class="btn" :to="{ name: 'products' }">تسوّق الآن</RouterLink>
          <RouterLink class="btn ghost" :to="{ name: 'products', query: { has_offer: 1 } }">العروض</RouterLink>
        </div>
        <div class="trust">
          <span><Icon name="truck" :size="18" />توصيل لكل المحافظات</span>
          <span><Icon name="shield" :size="18" />أصلي 100%</span>
          <span><Icon name="cash" :size="18" />الدفع عند الاستلام</span>
        </div>
      </div>
      <RouterLink v-if="slide" :to="slideTo(slide)" class="hero-img"><img :src="img(slide.image)" :alt="slide.brand?.name || 'عرض'"></RouterLink>
      <div v-else class="hero-img skeleton"></div>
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
.hero{margin-top:24px;display:grid;grid-template-columns:1.25fr 1fr;gap:20px}
.hero-txt{background:var(--soft2);border-radius:28px;padding:52px;display:flex;flex-direction:column;justify-content:center;gap:18px}
.pill{align-self:flex-start;background:#fff;color:var(--brand);font-size:13px;padding:6px 14px;border-radius:999px}
.hero h1{font-size:40px;line-height:1.4}
.hero p{margin:0;font-size:16px;line-height:1.8;max-width:500px}
.hero-cta{display:flex;gap:10px;flex-wrap:wrap}
.trust{display:flex;gap:18px;flex-wrap:wrap;font-size:13px;color:var(--muted);margin-top:6px}
.trust span{display:inline-flex;gap:6px;align-items:center}
.trust svg{color:var(--brand)}
.hero-img{border-radius:28px;overflow:hidden;background:var(--soft);min-height:420px}
.hero-img img{width:100%;height:100%;object-fit:cover}
@media (max-width:900px){.hero{grid-template-columns:1fr;margin-top:14px;gap:12px}.hero-img{min-height:0;height:210px;order:-1;border-radius:22px}.hero-txt{padding:22px;border-radius:22px;gap:12px}.hero h1{font-size:23px;line-height:1.5}.hero p{font-size:14px}.hero-cta .btn{flex:1;min-height:46px}.trust{gap:10px;font-size:12px}}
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
  .brand{width:110px;height:60px;padding:8px 14px}
  .cats{grid-auto-columns:116px;gap:10px;margin:0 -16px;padding:0 16px 6px}
  .cat{border-radius:14px}
  .cat span{font-size:12.5px;bottom:10px}
  .banner{border-radius:18px;margin-bottom:22px}
  .banner img{aspect-ratio:16/8}
}
</style>
