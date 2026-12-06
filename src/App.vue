<script setup>
import { onMounted } from 'vue'
import { useRoute } from 'vue-router'
import SiteHeader from './components/SiteHeader.vue'
import SiteFooter from './components/SiteFooter.vue'
import BottomNav from './components/BottomNav.vue'
import CartDrawer from './components/CartDrawer.vue'
import AuthModal from './components/AuthModal.vue'
import Icon from './components/Icon.vue'
import { ui } from './store'
import { loadInfo, loadHome, waLink } from './shared'

const route = useRoute()
onMounted(() => { loadInfo(); loadHome().catch(() => {}) })
</script>

<template>
  <SiteHeader />
  <main><RouterView /></main>
  <SiteFooter />
  <BottomNav v-if="route.name !== 'product' && route.name !== 'checkout'" />
  <CartDrawer />
  <AuthModal />
  <a v-if="waLink() && !['product','checkout'].includes(route.name)" class="wa-fab" :href="waLink()" target="_blank" rel="noopener" aria-label="تواصل عبر واتساب"><Icon name="wa" :size="26" /></a>
  <Transition name="t"><div v-if="ui.toast" class="toast" role="status">{{ ui.toast }}</div></Transition>
</template>

<style>
.wa-fab{position:fixed;bottom:110px;right:24px;z-index:40;width:56px;height:56px;border-radius:50%;background:#25D366;color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 24px rgba(37,211,102,.35)}
.toast{position:fixed;z-index:90;bottom:112px;left:50%;transform:translateX(-50%);background:var(--ink);color:#fff;padding:12px 20px;border-radius:14px;font-size:14px;max-width:90vw}
.t-enter-active,.t-leave-active{transition:opacity .2s,transform .2s}
.t-enter-from,.t-leave-to{opacity:0;transform:translate(-50%,10px)}
@media (max-width:760px){.wa-fab{bottom:92px;right:16px;width:50px;height:50px}.toast{bottom:96px}}
</style>
