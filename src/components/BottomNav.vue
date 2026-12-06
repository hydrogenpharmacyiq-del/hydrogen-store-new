<script setup>
import Icon from './Icon.vue'
import { ui, auth, cartCount } from '../store'
import { useRouter } from 'vue-router'
const router = useRouter()
function account() { auth.signedIn ? router.push({ name: 'account' }) : ((ui.authNext = null), (ui.authOpen = true)) }
</script>
<template>
  <nav class="bn" aria-label="التنقل">
    <RouterLink to="/" class="it" exact-active-class="on"><Icon name="home" :size="22" />الرئيسية</RouterLink>
    <RouterLink :to="{ name: 'products' }" class="it"><Icon name="grid" :size="22" />التصنيفات</RouterLink>
    <RouterLink :to="{ name: 'products', query: { has_offer: 1 } }" class="mid" aria-label="العروض"><b>%</b>العروض</RouterLink>
    <button class="it" @click="ui.cartOpen = true"><span class="ic"><Icon name="bag" :size="22" /><span v-if="cartCount" class="cnt">{{ cartCount }}</span></span>الحقيبة</button>
    <button class="it" @click="account"><Icon name="user" :size="22" />حسابي</button>
  </nav>
</template>
<style scoped>
.bn{position:fixed;z-index:45;bottom:18px;left:50%;transform:translateX(-50%);width:min(560px,calc(100% - 32px));height:72px;background:rgba(250,248,245,.97);backdrop-filter:blur(10px);border:1px solid #E4E0DA;border-radius:30px;box-shadow:0 12px 34px rgba(31,42,42,.13);display:flex;align-items:center;padding:0 8px;padding-bottom:env(safe-area-inset-bottom)}
.it{flex:1;height:56px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-size:12.5px;font-weight:700;color:#8C8F8E;background:none;border:0;border-radius:18px;transition:background .15s,color .15s}
.it:hover{color:var(--brand-d)}
.it.on,.it.router-link-exact-active{color:var(--brand-d);background:#E9E6E2}
.mid{width:82px;height:82px;margin:-40px 6px 0;flex:none;border-radius:50%;background:radial-gradient(circle at 50% 30%,var(--brand),var(--brand-d));border:5px solid #fff;outline:2.5px dashed #6E7F7C;outline-offset:2px;color:#fff;font-size:13px;font-weight:800;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.15;box-shadow:0 10px 24px rgba(31,79,75,.35)}
.mid b{font-size:20px;font-weight:800}
.ic{position:relative}
.cnt{position:absolute;top:-7px;left:-11px;min-width:19px;height:19px;border-radius:10px;background:var(--brand-d);color:#fff;font-size:10.5px;font-weight:700;display:flex;align-items:center;justify-content:center;padding:0 5px}
@media (max-width:760px){
  .bn{bottom:12px;height:64px;border-radius:26px;padding:0 6px}
  .it{height:50px;font-size:11px;gap:3px;border-radius:16px}
  .mid{width:64px;height:64px;margin-top:-32px;border-width:4px;font-size:10.5px;outline-width:2px}
  .mid b{font-size:16px}
}
</style>
