<script setup>
import Icon from './Icon.vue'
import { site, waLink } from '../shared'
</script>
<template>
  <footer class="ft">
    <div class="container ft-in">
      <div class="col about">
        <img src="/logo.webp" alt="صيدلية هيدروجين" width="56" height="56">
        <p>{{ site.info?.description || 'منتجات عناية أصلية من الوكلاء المعتمدين، مع توصيل لجميع محافظات العراق.' }}</p>
      </div>
      <div class="col">
        <b>تسوّق</b>
        <RouterLink v-for="c in site.cats.slice(0, 6)" :key="c.id" :to="{ name: 'category', params: { id: c.id } }">{{ c.name }}</RouterLink>
      </div>
      <div class="col">
        <b>خدمة الزبائن</b>
        <RouterLink :to="{ name: 'account' }">طلباتي وحسابي</RouterLink>
        <RouterLink :to="{ name: 'products', query: { has_offer: 1 } }">العروض</RouterLink>
        <a v-if="waLink()" :href="waLink()" target="_blank" rel="noopener">تواصل عبر واتساب</a>
      </div>
      <div class="col">
        <b>تواصل معنا</b>
        <a v-if="site.info?.phone" :href="`tel:${site.info.phone}`" dir="ltr" class="ltr">{{ site.info.phone }}</a>
        <span v-if="site.info?.address">{{ site.info.address }}</span>
        <div class="soc">
          <a v-if="site.info?.instagram" :href="site.info.instagram" target="_blank" rel="noopener">Instagram</a>
          <a v-if="site.info?.facebook" :href="site.info.facebook" target="_blank" rel="noopener">Facebook</a>
          <a v-if="site.info?.tiktok" :href="site.info.tiktok" target="_blank" rel="noopener">TikTok</a>
        </div>
      </div>
    </div>
    <div class="container copy">© {{ new Date().getFullYear() }} صيدلية هيدروجين — جميع الحقوق محفوظة</div>
  </footer>
</template>
<style scoped>
.ft{background:var(--soft);border-top:1px solid var(--line);margin-top:80px}
.ft-in{display:flex;flex-wrap:wrap;gap:40px;padding-top:48px;padding-bottom:28px}
.col{flex:1 1 160px;display:flex;flex-direction:column;gap:10px;font-size:14px;color:var(--muted)}
.col b{color:var(--ink);font-weight:600;margin-bottom:4px}
.col a:hover{color:var(--brand)}
.about{flex:2 1 260px}
.about p{margin:0;line-height:1.9;max-width:360px}
.ltr{text-align:right}
.soc{display:flex;gap:14px}
.copy{border-top:1px solid #E6ECEA;padding-top:16px;padding-bottom:18px;font-size:12px;color:var(--muted)}
</style>
