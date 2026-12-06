<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import Icon from './Icon.vue'
import { ui, auth, cart, lines, subtotal, cartCount, setQty, fetchCart, toast } from '../store'
import { firstImage, money, num } from '../api'
import { FREE_SHIPPING_FROM } from '../config'

const router = useRouter()
const code = ref(cart.coupon)
const couponMsg = ref('')
const freeLeft = computed(() => Math.max(0, FREE_SHIPPING_FROM - subtotal.value))
const freePct = computed(() => (FREE_SHIPPING_FROM ? Math.min(100, Math.round((subtotal.value / FREE_SHIPPING_FROM) * 100)) : 0))
const discount = computed(() => (auth.isLoggedIn ? Number(cart.serverTotals?.coupon_discount || 0) : 0))
const total = computed(() => subtotal.value - discount.value)

watch(() => ui.cartOpen, (o) => { document.documentElement.style.overflow = o ? 'hidden' : '' })

async function applyCoupon() {
  couponMsg.value = ''
  const c = code.value.trim()
  if (!c) return
  cart.coupon = c
  if (auth.isLoggedIn) {
    try { await fetchCart({ coupon_code: c }); couponMsg.value = Number(cart.serverTotals?.coupon_discount) ? 'تم تطبيق الكوبون' : 'الكوبون غير صالح لهذه السلة' }
    catch (e) { couponMsg.value = e.message; cart.coupon = '' }
  } else couponMsg.value = 'راح يُطبّق الخصم ويظهر عند تأكيد الطلب'
}
function next() {
  ui.cartOpen = false
  if (auth.isLoggedIn) router.push({ name: 'checkout' })
  else { ui.authNext = 'checkout'; ui.authOpen = true }
}
function close() { ui.cartOpen = false }
</script>

<template>
  <Transition name="fade"><div v-if="ui.cartOpen" class="scrim" @click="close"></div></Transition>
  <Transition name="slide">
    <aside v-if="ui.cartOpen" class="drawer" role="dialog" aria-modal="true" aria-label="السلة" @keydown.esc="close">
      <div class="d-head">
        <h2>السلة <span class="muted">({{ cartCount }})</span></h2>
        <button class="x" aria-label="إغلاق" @click="close"><Icon name="x" :size="18" /></button>
      </div>

      <div v-if="FREE_SHIPPING_FROM && lines.length" class="free">
        <span>{{ freeLeft ? `باقيلك ${num(freeLeft)} د.ع وتحصل على توصيل مجاني` : 'مبروك! حصلت على توصيل مجاني' }}</span>
        <div class="bar"><i :style="{ width: freePct + '%' }"></i></div>
      </div>

      <div v-if="!lines.length" class="empty">
        <span class="e-ic"><Icon name="bag" :size="30" /></span>
        <b>سلّتك فارغة</b>
        <span class="muted">أضف منتجات لسلّتك وابدأ التسوق</span>
        <button class="btn" @click="close(); router.push('/')">متابعة التسوق</button>
      </div>

      <div v-else class="items">
        <div v-for="l in lines" :key="l.product_id" class="it" :class="{ busy: cart.busyId === l.product_id }">
          <RouterLink :to="{ name: 'product', params: { id: l.product_id } }" class="thumb" @click="close"><img :src="firstImage(l.product)" alt=""></RouterLink>
          <div class="info">
            <RouterLink :to="{ name: 'product', params: { id: l.product_id } }" class="nm" dir="auto" @click="close">{{ l.product?.name }}</RouterLink>
            <span class="price">{{ money(l.unit) }}</span>
            <div class="row">
              <div class="stepper">
                <button aria-label="زيادة" @click="setQty({ ...l.product, id: l.product_id }, l.quantity + 1)"><Icon name="plus" :size="14" /></button>
                <span>{{ l.quantity }}</span>
                <button aria-label="إنقاص" :disabled="l.quantity <= 1" @click="setQty({ ...l.product, id: l.product_id }, l.quantity - 1)"><Icon name="minus" :size="14" /></button>
              </div>
              <button class="del" aria-label="حذف" @click="setQty({ id: l.product_id }, 0)"><Icon name="trash" :size="18" /></button>
            </div>
          </div>
        </div>
      </div>

      <div v-if="lines.length" class="d-foot">
        <b class="inv">الفاتورة</b>
        <div class="ln"><span>المجموع الفرعي</span><span>{{ money(subtotal) }}</span></div>
        <div v-if="discount" class="ln disc"><span>خصم الكوبون</span><span>− {{ money(discount) }}</span></div>
        <form class="coupon" @submit.prevent="applyCoupon">
          <label class="sr" for="cpn">كود الخصم</label>
          <input id="cpn" v-model="code" placeholder="كود الخصم" autocomplete="off">
          <button class="btn soft" :disabled="!code.trim()">تطبيق</button>
        </form>
        <span v-if="couponMsg" class="cmsg">{{ couponMsg }}</span>
        <div class="ln tot"><span>الإجمالي</span><span>{{ money(total) }}</span></div>
        <span class="muted note">سعر التوصيل يُحسب حسب محافظتك بالخطوة الجاية</span>
        <button class="btn block next" @click="next">التالي <Icon name="chevL" :size="18" /></button>
      </div>
    </aside>
  </Transition>
</template>

<style scoped>
.scrim{position:fixed;inset:0;background:rgba(31,42,42,.38);z-index:60}
.drawer{position:fixed;top:0;bottom:0;left:0;width:min(440px,100vw);background:#fff;z-index:61;display:flex;flex-direction:column;box-shadow:0 0 40px rgba(0,0,0,.12)}
.d-head{display:flex;justify-content:space-between;align-items:center;padding:18px 22px;border-bottom:1px solid var(--line)}
.d-head h2{font-size:20px}
.d-head .muted{font-size:14px}
.x{width:44px;height:44px;border-radius:50%;border:0;background:var(--soft);display:flex;align-items:center;justify-content:center}
.free{padding:14px 22px;background:var(--soft2);display:flex;flex-direction:column;gap:9px;font-size:13px;color:var(--brand-d)}
.bar{height:6px;border-radius:3px;background:#DCE8E5;overflow:hidden}
.bar i{display:block;height:100%;background:var(--brand);border-radius:3px;transition:width .4s}
.items{flex:1;overflow:auto;padding:6px 22px}
.it{display:flex;gap:14px;padding:16px 0;border-bottom:1px solid var(--line)}
.it.busy{opacity:.5;pointer-events:none}
.thumb{width:84px;height:84px;border-radius:14px;background:var(--soft);flex:none;overflow:hidden}
.thumb img{width:100%;height:100%;object-fit:contain;mix-blend-mode:multiply}
.info{flex:1;display:flex;flex-direction:column;gap:6px;min-width:0}
.nm{font-size:14px;line-height:1.45;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.row{display:flex;justify-content:space-between;align-items:center}
.stepper{display:flex;align-items:center;border:1px solid var(--line2);border-radius:999px;height:38px}
.stepper button{width:38px;height:36px;border:0;background:none;display:flex;align-items:center;justify-content:center}
.stepper button:disabled{opacity:.35}
.stepper span{min-width:20px;text-align:center;font-weight:600}
.del{width:40px;height:40px;border:0;background:none;color:var(--muted);display:flex;align-items:center;justify-content:center}
.d-foot{border-top:1px solid var(--line);padding:16px 22px calc(20px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:10px}
.inv{font-family:var(--head);font-weight:500}
.ln{display:flex;justify-content:space-between;font-size:14px;color:var(--muted)}
.ln.disc{color:var(--brand)}
.ln.tot{font-size:19px;font-weight:600;color:var(--ink)}
.coupon{display:flex;gap:8px}
.coupon input{flex:1;height:46px;border:1px solid var(--line2);border-radius:14px;padding:0 14px;outline:none;min-width:0}
.coupon .btn{min-height:46px;border-radius:14px;padding:0 18px}
.cmsg{font-size:12px;color:var(--brand-d)}
.note{font-size:12px}
.next{min-height:54px;font-size:16px}
.empty{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;padding:30px}
.e-ic{width:76px;height:76px;border-radius:50%;background:var(--soft2);color:var(--brand);display:flex;align-items:center;justify-content:center}
.fade-enter-active,.fade-leave-active{transition:opacity .25s}
.fade-enter-from,.fade-leave-to{opacity:0}
.slide-enter-active,.slide-leave-active{transition:transform .3s cubic-bezier(.2,.8,.2,1)}
.slide-enter-from,.slide-leave-to{transform:translateX(-100%)}
</style>
