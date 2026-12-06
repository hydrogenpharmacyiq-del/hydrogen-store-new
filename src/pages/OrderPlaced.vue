<script setup>
import Icon from '../components/Icon.vue'
import { money } from '../api'
import { waLink } from '../shared'
const order = history.state?.order || null
const no = order?.order_number || order?.id || order?.order_id
const steps = [['check', 'تم استلام طلبك', 'الآن', true], ['box', 'قيد التجهيز', 'الصيدلية تجهّز طلبك', true], ['truck', 'بالطريق إليك', 'المندوب يتصل بك قبل الوصول', false], ['home', 'تم التوصيل', '', false]]
</script>
<template>
  <div class="container op">
    <div class="card">
      <span class="ok"><Icon name="check" :size="38" :stroke="2.2" /></span>
      <h1>شكراً، وصلنا طلبك!</h1>
      <p class="muted">{{ no ? `رقم الطلب #${no} — ` : '' }}راح نتصل بك لتأكيد الطلب</p>
      <div v-if="order?.items?.length" class="items">
        <div v-for="(i, k) in order.items" :key="k"><span dir="auto">{{ i.name }}</span><b>× {{ i.quantity }}</b></div>
        <div v-if="order.total" class="tot"><span>الإجمالي</span><b>{{ money(order.total) }}</b></div>
      </div>
      <ol class="tl">
        <li v-for="(s, i) in steps" :key="i" :class="{ done: s[3] }"><span class="dot"><Icon :name="s[0]" :size="18" /></span><span><b>{{ s[1] }}</b><small class="muted">{{ s[2] }}</small></span></li>
      </ol>
      <div class="acts">
        <RouterLink to="/" class="btn">متابعة التسوق</RouterLink>
        <a v-if="waLink()" :href="waLink(no ? `استفسار عن الطلب #${no}` : '')" target="_blank" rel="noopener" class="btn ghost"><Icon name="wa" :size="18" />تواصل معنا</a>
      </div>
    </div>
  </div>
</template>
<style scoped>
.op{padding:40px 16px;display:flex;justify-content:center}
.card{width:min(560px,100%);border:1px solid var(--line);border-radius:28px;padding:40px;display:flex;flex-direction:column;gap:18px;align-items:center;text-align:center}
.ok{width:80px;height:80px;border-radius:50%;background:var(--tint);color:var(--brand);display:flex;align-items:center;justify-content:center}
.card h1{font-size:26px}
.card p{margin:0}
.items{width:100%;background:var(--soft);border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:8px;font-size:14px;text-align:right}
.items div{display:flex;justify-content:space-between;gap:10px}
.items .tot{border-top:1px solid var(--line2);padding-top:8px;font-size:16px}
.tl{list-style:none;margin:0;padding:0;width:100%;display:flex;flex-direction:column;gap:18px;text-align:right}
.tl li{display:flex;gap:14px;align-items:center}
.tl li span:last-child{display:flex;flex-direction:column;gap:2px}
.dot{width:42px;height:42px;border-radius:50%;background:var(--soft);color:#9FB3AF;display:flex;align-items:center;justify-content:center;flex:none}
.done .dot{background:var(--brand);color:#fff}
.tl li:not(.done) b{color:var(--muted)}
.acts{display:flex;gap:10px;width:100%}
.acts .btn{flex:1}
@media (max-width:600px){.card{padding:26px 20px}.acts{flex-direction:column}}
</style>
