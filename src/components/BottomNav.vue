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
.bn{position:fixed;z-index:45;bottom:18px;left:50%;transform:translateX(-50%);width:min(520px,calc(100% - 32px));height:68px;background:linear-gradient(135deg,#255B56,#173936);border-radius:999px;box-shadow:0 14px 34px rgba(23,57,54,.35),inset 0 1px 0 rgba(255,255,255,.08);display:flex;align-items:center;padding:0 10px;padding-bottom:env(safe-area-inset-bottom)}
.it{position:relative;flex:1;height:52px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:11.5px;font-weight:600;color:rgba(255,255,255,.62);background:none;border:0;border-radius:999px;transition:color .15s,background .15s}
@media (hover:hover){.it:hover{color:#fff}}
.it.on,.it.router-link-exact-active{color:#fff;background:rgba(255,255,255,.12)}
.mid{width:66px;height:66px;margin:-34px 8px 0;flex:none;border-radius:50%;background:#fff;color:var(--brand-d);font-size:11px;font-weight:800;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.1;box-shadow:0 0 0 6px rgba(37,91,86,.18),0 10px 22px rgba(23,57,54,.35);transition:transform .15s}
.mid:hover{transform:translateY(-2px)}
.mid b{font-size:20px;font-weight:800;color:var(--sale)}
.ic{position:relative}
.cnt{position:absolute;top:-7px;left:-11px;min-width:18px;height:18px;border-radius:9px;background:var(--sale);color:#fff;font-size:10.5px;font-weight:700;display:flex;align-items:center;justify-content:center;padding:0 5px;box-shadow:0 0 0 2px #1F4A46}
@media (max-width:760px){
  .bn{bottom:12px;height:62px;padding:0 6px}
  .it{height:48px;font-size:10.5px}
  .mid{width:58px;height:58px;margin-top:-30px;font-size:10px}
  .mid b{font-size:17px}
}
</style>
