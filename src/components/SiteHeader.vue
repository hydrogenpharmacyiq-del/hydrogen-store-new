<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import Icon from './Icon.vue'
import { ui, auth, cartCount } from '../store'
import { site } from '../shared'
import { img } from '../api'

const router = useRouter()
const q = ref('')
function search() {
  const v = q.value.trim()
  if (v) router.push({ name: 'products', query: { name: v } })
}
function account() {
  if (auth.isLoggedIn) router.push({ name: 'account' })
  else { ui.authNext = null; ui.authOpen = true }
}
</script>

<template>
  <div class="topbar">
    <div class="container topbar-in">
      <span class="tb-item"><Icon name="truck" :size="16" />توصيل لجميع محافظات العراق</span>
      <span class="tb-item hide-sm"><Icon name="shield" :size="16" />منتجات أصلية من الوكلاء المعتمدين</span>
      <a v-if="site.info?.phone" class="tb-item hide-sm" :href="`tel:${site.info.phone}`" dir="ltr"><Icon name="phone" :size="15" />{{ site.info.phone }}</a>
    </div>
  </div>
  <header class="hdr">
    <div class="container hdr-in">
      <RouterLink to="/" class="logo" aria-label="صيدلية هيدروجين — الرئيسية">
        <img src="/logo.webp" alt="" width="46" height="46">
        <span class="logo-t"><b>صيدلية هيدروجين</b><small dir="ltr">HYDROGEN PHARMACY</small></span>
      </RouterLink>
      <form class="search" role="search" @submit.prevent="search">
        <Icon name="search" :size="18" />
        <label class="sr" for="q">بحث</label>
        <input id="q" v-model="q" type="search" placeholder="ابحث عن منتج، ماركة أو مشكلة بشرة…" autocomplete="off">
      </form>
      <div class="hdr-actions">
        <button class="act hide-sm" @click="account"><Icon name="user" /><span>{{ auth.isLoggedIn ? (auth.user?.full_name?.split(' ')[0] || 'حسابي') : 'تسجيل الدخول' }}</span></button>
        <button class="cart-btn" aria-label="السلة" @click="ui.cartOpen = true">
          <Icon name="bag" />
          <span v-if="cartCount" class="cnt">{{ cartCount }}</span>
        </button>
      </div>
    </div>
    <nav class="container cats" aria-label="الأقسام">
      <RouterLink :to="{ name: 'products', query: { has_offer: 1 } }" class="cat offer">العروض</RouterLink>
      <RouterLink v-for="c in site.cats" :key="c.id" :to="{ name: 'category', params: { id: c.id } }" class="cat">{{ c.name }}</RouterLink>
      <RouterLink :to="{ name: 'products' }" class="cat">كل المنتجات</RouterLink>
    </nav>
  </header>
</template>

<style scoped>
.topbar{background:var(--soft);border-bottom:1px solid var(--line);font-size:13px;color:var(--muted)}
.topbar-in{display:flex;gap:22px;padding:9px 24px;flex-wrap:wrap}
.tb-item{display:inline-flex;align-items:center;gap:7px}
.tb-item svg{color:var(--brand)}
.tb-item:last-child{margin-inline-start:auto}
.hdr{position:sticky;top:0;z-index:40;background:rgba(255,255,255,.96);backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
.hdr-in{display:flex;align-items:center;gap:22px;padding:14px 24px}
.logo{display:flex;align-items:center;gap:10px}
.logo img{width:46px;height:46px;object-fit:contain}
.logo-t{display:flex;flex-direction:column;line-height:1.2}
.logo-t b{font-family:var(--head);font-weight:600;font-size:19px}
.logo-t small{font-size:10px;letter-spacing:2px;color:var(--muted)}
.search{flex:1;display:flex;align-items:center;gap:10px;background:var(--soft);border:1px solid var(--line);border-radius:999px;padding:0 18px;height:48px;color:var(--muted)}
.search input{flex:1;border:0;background:transparent;outline:none;font-size:14px;color:var(--ink);min-width:0}
.hdr-actions{display:flex;align-items:center;gap:8px}
.act{display:flex;align-items:center;gap:8px;background:none;border:0;padding:10px 12px;min-height:44px;font-size:14px}
.cart-btn{position:relative;width:48px;height:48px;border-radius:50%;border:1px solid var(--line);background:#fff;display:flex;align-items:center;justify-content:center}
.cnt{position:absolute;top:-4px;left:-4px;min-width:20px;height:20px;padding:0 5px;border-radius:10px;background:var(--brand);color:#fff;font-size:11px;display:flex;align-items:center;justify-content:center}
.cats{display:flex;gap:4px;overflow-x:auto;padding-bottom:10px;scrollbar-width:none}
.cats::-webkit-scrollbar{display:none}
.cat{padding:8px 14px;border-radius:999px;font-size:14px;color:#3C4746;white-space:nowrap}
.cat:hover,.cat.router-link-exact-active{background:var(--soft2)}
.cat.offer{background:var(--sale-bg);color:var(--sale);font-weight:500}
@media (max-width:760px){
  .hide-sm{display:none}
  .hdr-in{flex-wrap:wrap;gap:12px;padding:10px 16px}
  .search{order:3;flex-basis:100%;height:44px}
  .logo-t b{font-size:16px}
  .hdr-actions{margin-inline-start:auto}
}
</style>
