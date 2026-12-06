<script setup>
import { ref, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import Icon from './Icon.vue'
import { ui, auth, cartCount } from '../store'
import { site } from '../shared'

const router = useRouter()
const q = ref('')
const searchOpen = ref(false)
const qInput = ref(null)
function search() {
  const v = q.value.trim()
  if (v) { router.push({ name: 'products', query: { name: v } }); searchOpen.value = false }
}
async function toggleSearch() {
  searchOpen.value = !searchOpen.value
  if (searchOpen.value) { await nextTick(); qInput.value?.focus() }
}
function account() {
  if (auth.isLoggedIn) router.push({ name: 'account' })
  else { ui.authNext = null; ui.authOpen = true }
}
</script>

<template>
  <header class="hdr">
    <div class="container hdr-in">
      <div class="side start">
        <a v-if="site.info?.phone" class="ic" :href="`tel:${site.info.phone}`" aria-label="اتصل بنا"><Icon name="phone" :size="21" /></a>
        <RouterLink v-else class="ic" :to="{ name: 'products' }" aria-label="الأقسام"><Icon name="menu" :size="22" /></RouterLink>
        <button class="txt hide-sm" @click="account"><Icon name="user" :size="19" />{{ auth.isLoggedIn ? (auth.user?.full_name?.split(' ')[0] || 'حسابي') : 'تسجيل الدخول' }}</button>
      </div>

      <RouterLink to="/" class="logo" aria-label="صيدلية هيدروجين — الرئيسية">
        <img src="/logo.webp" alt="" width="40" height="40">
        <span class="logo-t"><b>صيدلية هيدروجين</b><small dir="ltr">HYDROGEN</small></span>
      </RouterLink>

      <div class="side end">
        <button class="ic" :class="{ on: searchOpen }" aria-label="بحث" @click="toggleSearch"><Icon :name="searchOpen ? 'x' : 'search'" :size="21" /></button>
        <button class="ic" aria-label="السلة" @click="ui.cartOpen = true">
          <Icon name="bag" :size="22" />
          <span v-if="cartCount" class="cnt">{{ cartCount }}</span>
        </button>
      </div>
    </div>

    <form v-show="searchOpen" class="container search" role="search" @submit.prevent="search">
      <div class="search-box">
        <Icon name="search" :size="18" />
        <label class="sr" for="q">بحث</label>
        <input id="q" ref="qInput" v-model="q" type="search" placeholder="ابحث عن منتج أو ماركة…" autocomplete="off">
      </div>
    </form>

    <nav class="container cats hide-sm" aria-label="الأقسام">
      <RouterLink :to="{ name: 'products', query: { has_offer: 1 } }" class="cat offer">العروض</RouterLink>
      <RouterLink v-for="c in site.cats" :key="c.id" :to="{ name: 'category', params: { id: c.id } }" class="cat">{{ c.name }}</RouterLink>
      <RouterLink :to="{ name: 'products' }" class="cat">كل المنتجات</RouterLink>
    </nav>
  </header>
</template>

<style scoped>
.hdr{position:sticky;top:0;z-index:40;background:rgba(255,255,255,.97);backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
.hdr-in{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:12px 24px;min-height:72px}
.side{display:flex;align-items:center;gap:6px}
.side.end{justify-content:flex-end}
.ic{position:relative;width:44px;height:44px;border-radius:50%;border:0;background:none;display:flex;align-items:center;justify-content:center;color:var(--brand-d)}
.ic:hover,.ic.on{background:var(--soft2)}
.txt{display:flex;align-items:center;gap:7px;background:none;border:0;padding:8px 10px;font-size:14px;color:var(--brand-d)}
.logo{display:flex;align-items:center;gap:9px;justify-self:center}
.logo img{width:40px;height:40px;object-fit:contain}
.logo-t{display:flex;flex-direction:column;align-items:center;line-height:1.15}
.logo-t b{font-weight:800;font-size:18px;color:var(--brand-d)}
.logo-t small{font-size:9px;letter-spacing:3.5px;color:var(--brand)}
.cnt{position:absolute;top:3px;left:2px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:var(--brand);color:#fff;font-size:10.5px;font-weight:700;display:flex;align-items:center;justify-content:center}
.search{padding-bottom:12px}
.search-box{display:flex;align-items:center;gap:10px;background:var(--soft);border:1px solid var(--line);border-radius:999px;padding:0 18px;height:46px;color:var(--muted);max-width:640px;margin:0 auto}
.search-box input{flex:1;border:0;background:transparent;outline:none;font-size:15px;color:var(--ink);min-width:0}
.cats{display:flex;justify-content:center;gap:4px;overflow-x:auto;padding-bottom:10px;scrollbar-width:none}
.cats::-webkit-scrollbar{display:none}
.cat{padding:7px 14px;border-radius:999px;font-size:14px;font-weight:500;color:#3C4746;white-space:nowrap}
.cat:hover,.cat.router-link-exact-active{background:var(--soft2)}
.cat.offer{color:var(--sale);font-weight:700}
@media (max-width:760px){
  .hide-sm{display:none}
  .hdr-in{padding:8px 10px;min-height:60px}
  .logo img{width:32px;height:32px}
  .logo-t b{font-size:15px}
  .logo-t small{font-size:8px}
}
</style>
