<script setup>
import Icon from './Icon.vue'
import { ui, auth, cartCount } from '../store'
import { useRouter } from 'vue-router'
const router = useRouter()
function account() { auth.isLoggedIn ? router.push({ name: 'account' }) : ((ui.authNext = null), (ui.authOpen = true)) }
</script>
<template>
  <nav class="bn" aria-label="التنقل">
    <RouterLink to="/" class="it" exact-active-class="on"><Icon name="home" :size="22" />الرئيسية</RouterLink>
    <RouterLink :to="{ name: 'products' }" class="it"><Icon name="grid" :size="22" />الأقسام</RouterLink>
    <RouterLink :to="{ name: 'products', query: { has_offer: 1 } }" class="mid" aria-label="العروض"><Icon name="tag" :size="20" />العروض</RouterLink>
    <button class="it" @click="ui.cartOpen = true"><span class="ic"><Icon name="bag" :size="22" /><span v-if="cartCount" class="cnt">{{ cartCount }}</span></span>السلة</button>
    <button class="it" @click="account"><Icon name="user" :size="22" />حسابي</button>
  </nav>
</template>
<style scoped>
.bn{display:none}
@media (max-width:760px){
  .bn{position:fixed;z-index:45;bottom:12px;left:12px;right:12px;height:66px;background:#fff;border:1px solid var(--line);border-radius:24px;box-shadow:0 8px 28px rgba(31,42,42,.10);display:flex;align-items:center;padding:0 6px;padding-bottom:env(safe-area-inset-bottom)}
  .it{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;font-size:11px;color:var(--muted);background:none;border:0;min-height:48px;justify-content:center}
  .it.on,.it.router-link-exact-active{color:var(--brand)}
  .mid{width:60px;height:60px;margin-top:-30px;border-radius:50%;background:var(--brand);border:4px solid #fff;color:#fff;font-size:10px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;flex:none;box-shadow:0 6px 16px rgba(47,111,106,.35)}
  .ic{position:relative}
  .cnt{position:absolute;top:-6px;left:-10px;min-width:17px;height:17px;border-radius:9px;background:var(--brand);color:#fff;font-size:10px;display:flex;align-items:center;justify-content:center;padding:0 4px}
}
</style>
