<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import Icon from '../components/Icon.vue'
import { api, firstImage, money, normPhone, validPhone } from '../api'
import { auth, cart, lines, subtotal, fetchCart, ui, toast } from '../store'
import { site, loadCities } from '../shared'

const router = useRouter()
const cities = computed(() => site.countries.flatMap((c) => (c.cities || []).map((x) => ({ ...x, country_id: c.id }))))
const form = reactive({ name: auth.user?.full_name || '', phone: auth.user?.phone_number || '', city_id: '', landmark: '', notes: '' })
const errors = ref({})
const err = ref('')
const busy = ref(false)
const coupon = ref(cart.coupon)
// للمسجّلين
const addresses = ref([])
const addressId = ref(null)
const newAddr = reactive({ name: 'المنزل', city_id: '', region: '', street: '', land_mark: '' })
const addingAddr = ref(false)

onMounted(async () => {
  if (!auth.signedIn) { ui.authNext = 'checkout'; ui.authOpen = true; router.replace('/'); return }
  try { await loadCities() } catch (e) { err.value = e.message }
  if (auth.isLoggedIn) {
    try { await fetchCart(cart.coupon ? { coupon_code: cart.coupon } : undefined) } catch {}
    await loadAddresses()
  }
})
async function loadAddresses() {
  try { const r = await api.get('/get-customer-addresses'); addresses.value = r.data || []; if (!addressId.value && addresses.value[0]) addressId.value = addresses.value[0].id; addingAddr.value = !addresses.value.length } catch {}
}
const selectedCityId = computed(() => auth.isLoggedIn ? (addresses.value.find((a) => a.id === addressId.value)?.city_id ?? addresses.value.find((a) => a.id === addressId.value)?.city?.id) : form.city_id)
const delivery = computed(() => {
  if (auth.isLoggedIn && cart.serverTotals?.delivery_price != null && Number(cart.serverTotals.delivery_price)) return Number(cart.serverTotals.delivery_price)
  const c = cities.value.find((x) => String(x.id) === String(selectedCityId.value))
  return c ? Number(c.delivery_price) || 0 : null
})
const discount = computed(() => (auth.isLoggedIn ? Number(cart.serverTotals?.coupon_discount || 0) : 0))
const total = computed(() => subtotal.value - discount.value + (delivery.value || 0))

async function applyCoupon() {
  cart.coupon = coupon.value.trim()
  if (auth.isLoggedIn && cart.coupon) {
    try { await fetchCart({ coupon_code: cart.coupon }); toast(discount.value ? 'تم تطبيق الكوبون' : 'الكوبون غير صالح لهذه السلة') } catch (e) { toast(e.message); cart.coupon = '' }
  } else if (cart.coupon) toast('راح يُطبّق الخصم عند تأكيد الطلب')
}
async function saveAddress() {
  const c = cities.value.find((x) => String(x.id) === String(newAddr.city_id))
  if (!newAddr.name.trim() || !c || !newAddr.region.trim() || !newAddr.street.trim() || !newAddr.land_mark.trim()) { err.value = 'يرجى إكمال كل حقول العنوان'; return }
  err.value = ''; busy.value = true
  try {
    const before = new Set(addresses.value.map((a) => a.id))
    await api.post('/create-customer-address', { name: newAddr.name.trim(), country_id: c.country_id, city_id: c.id, region: newAddr.region.trim(), street: newAddr.street.trim(), land_mark: newAddr.land_mark.trim() })
    await loadAddresses()
    const added = addresses.value.find((a) => !before.has(a.id)); if (added) addressId.value = added.id
    addingAddr.value = false
  } catch (e) { err.value = e.message } finally { busy.value = false }
}
function validate() {
  const e = {}
  if (!form.name.trim()) e.name = 'الرجاء إدخال الاسم'
  if (!validPhone(form.phone)) e.phone = 'أدخل رقم هاتف عراقي من 11 رقماً يبدأ بـ 07'
  if (!form.city_id) e.city_id = 'الرجاء اختيار المحافظة'
  if (!form.landmark.trim()) e.landmark = 'الرجاء إدخال المنطقة والشارع وأقرب نقطة دالة'
  errors.value = e
  return !Object.keys(e).length
}
async function placeOrder() {
  err.value = ''
  if (!lines.value.length) { err.value = 'السلة فارغة'; return }
  if (busy.value) return
  if (!auth.isLoggedIn) {
    if (!validate()) return
    const items = new Map()
    lines.value.forEach((l) => items.set(l.product_id, (items.get(l.product_id) || 0) + l.quantity))
    const body = { customer_name: form.name.trim(), customer_phone: normPhone(form.phone), customer_city_id: Number(form.city_id), nearest_landmark: form.landmark.trim(), items: [...items].map(([product_id, quantity]) => ({ product_id, quantity })) }
    if (form.notes.trim()) body.notes = form.notes.trim()
    if (cart.coupon) body.coupon_code = cart.coupon
    busy.value = true
    try {
      const r = await api.post('/create-web-order', body)
      const summary = { items: lines.value.map((l) => ({ name: l.product?.name, quantity: l.quantity })), total: total.value, delivery: delivery.value, name: form.name, ...(r.data || {}) }
      cart.guestLines = []; cart.coupon = ''
      router.replace({ name: 'order-placed', state: { order: JSON.parse(JSON.stringify(summary)) } })
    } catch (e) { err.value = e.message; toast(e.message) } finally { busy.value = false }
    return
  }
  if (!addressId.value) { err.value = 'الرجاء اختيار عنوان التوصيل'; return }
  const body = { address_id: addressId.value }
  if (cart.coupon) body.coupon_code = cart.coupon
  if (form.notes.trim()) body.notes = form.notes.trim().slice(0, 255)
  const summary = { items: lines.value.map((l) => ({ name: l.product?.name, quantity: l.quantity })), total: total.value, delivery: delivery.value, name: auth.user?.full_name }
  busy.value = true
  try {
    const r = await api.post('/create-order', body)
    cart.coupon = ''
    await fetchCart().catch(() => {})
    router.replace({ name: 'order-placed', state: { order: JSON.parse(JSON.stringify({ ...summary, ...(r.data || {}) })) } })
  } catch (e) { err.value = e.message; toast(e.message) } finally { busy.value = false }
}
const addrLine = (a) => [a.city?.name, a.region, a.street, a.land_mark].filter(Boolean).join('، ')
</script>

<template>
  <div class="container co">
    <div class="steps" aria-label="خطوات الطلب">
      <span class="st done"><i><Icon name="check" :size="14" :stroke="2.4" /></i>السلة</span><span class="ln on"></span>
      <span class="st cur"><i>2</i>التوصيل والدفع</span><span class="ln"></span>
      <span class="st"><i>3</i>تأكيد الطلب</span>
    </div>

    <div v-if="!lines.length" class="empty">
      <h1>سلّتك فارغة</h1>
      <RouterLink to="/" class="btn">متابعة التسوق</RouterLink>
    </div>

    <div v-else class="grid">
      <form class="main" novalidate @submit.prevent="placeOrder">
        <section class="box">
          <div class="box-h"><h2>معلومات التوصيل</h2>
            <button v-if="!auth.signedIn" type="button" class="lnk" @click="ui.authNext = 'checkout'; ui.authOpen = true">عندك حساب؟ سجّل دخول</button>
          </div>

          <template v-if="!auth.isLoggedIn">
            <div class="two">
              <label class="field">الاسم الكامل<input v-model="form.name" autocomplete="name" placeholder="مثال: زينب علي"><span v-if="errors.name" class="err">{{ errors.name }}</span></label>
              <label class="field">رقم الموبايل<input v-model="form.phone" dir="ltr" inputmode="tel" autocomplete="tel" placeholder="07XX XXX XXXX"><span v-if="errors.phone" class="err">{{ errors.phone }}</span></label>
            </div>
            <label class="field">المحافظة
              <select v-model="form.city_id"><option value="" disabled>اختر المحافظة</option><option v-for="c in cities" :key="c.id" :value="c.id">{{ c.name }}{{ Number(c.delivery_price) ? ` — توصيل ${money(c.delivery_price)}` : '' }}</option></select>
              <span v-if="errors.city_id" class="err">{{ errors.city_id }}</span>
            </label>
            <label class="field">العنوان وأقرب نقطة دالة<input v-model="form.landmark" placeholder="المنطقة، الشارع، قرب …"><span v-if="errors.landmark" class="err">{{ errors.landmark }}</span></label>
          </template>

          <template v-else>
            <div class="addrs">
              <label v-for="a in addresses" :key="a.id" class="addr" :class="{ on: addressId === a.id }">
                <input type="radio" name="addr" :value="a.id" v-model="addressId">
                <span><b>{{ a.name }}</b><small class="muted">{{ addrLine(a) }}</small></span>
              </label>
            </div>
            <button v-if="!addingAddr" type="button" class="btn ghost" @click="addingAddr = true"><Icon name="plus" :size="16" />عنوان جديد</button>
            <div v-else class="newaddr">
              <div class="two">
                <label class="field">اسم العنوان<input v-model="newAddr.name" placeholder="المنزل / العمل"></label>
                <label class="field">المحافظة<select v-model="newAddr.city_id"><option value="" disabled>اختر</option><option v-for="c in cities" :key="c.id" :value="c.id">{{ c.name }}</option></select></label>
                <label class="field">المنطقة<input v-model="newAddr.region"></label>
                <label class="field">الشارع<input v-model="newAddr.street"></label>
              </div>
              <label class="field">أقرب نقطة دالة<input v-model="newAddr.land_mark"></label>
              <div class="row"><button type="button" class="btn" :disabled="busy" @click="saveAddress">حفظ العنوان</button><button v-if="addresses.length" type="button" class="btn ghost" @click="addingAddr = false">إلغاء</button></div>
            </div>
          </template>
          <label class="field">ملاحظات للمندوب (اختياري)<textarea v-model="form.notes" rows="2" maxlength="255"></textarea></label>
        </section>

        <section class="box">
          <h2>طريقة الدفع</h2>
          <label class="pay on"><input type="radio" checked><span><b>الدفع عند الاستلام</b><small class="muted">ادفع نقداً للمندوب بعد ما تستلم طلبك</small></span><Icon name="cash" :size="24" /></label>
        </section>
      </form>

      <aside class="sum">
        <h2>ملخّص الطلب</h2>
        <div class="lines">
          <div v-for="l in lines" :key="l.product_id" class="ln">
            <span class="th"><img :src="firstImage(l.product)" alt=""><i>{{ l.quantity }}</i></span>
            <span class="nm" dir="auto">{{ l.product?.name }}</span>
            <b>{{ money(l.total) }}</b>
          </div>
        </div>
        <form class="coupon" @submit.prevent="applyCoupon"><label class="sr" for="cc">كود الخصم</label><input id="cc" v-model="coupon" placeholder="كود الخصم"><button class="btn soft" :disabled="!coupon.trim()">تطبيق</button></form>
        <div class="row-s"><span>المجموع الفرعي</span><span>{{ money(subtotal) }}</span></div>
        <div v-if="discount" class="row-s disc"><span>خصم الكوبون</span><span>− {{ money(discount) }}</span></div>
        <div class="row-s"><span>التوصيل</span><span>{{ delivery === null ? 'اختر المحافظة' : delivery ? money(delivery) : 'مجاني' }}</span></div>
        <div class="row-s tot"><span>الإجمالي</span><span>{{ money(total) }}</span></div>
        <p v-if="err" class="err">{{ err }}</p>
        <button class="btn block go" :disabled="busy" @click="placeOrder">{{ busy ? 'جاري إرسال الطلب…' : 'تأكيد الطلب' }}</button>
        <small class="muted">الدفع عند الاستلام — راح نتصل بك لتأكيد الطلب</small>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.co{padding-top:24px}
.steps{display:flex;align-items:center;justify-content:center;gap:10px;margin-bottom:28px;flex-wrap:wrap}
.st{display:flex;align-items:center;gap:8px;font-size:14px;color:var(--muted)}
.st i{width:30px;height:30px;border-radius:50%;background:var(--line);display:flex;align-items:center;justify-content:center;font-style:normal;font-size:13px}
.st.done i,.st.cur i{background:var(--brand);color:#fff}
.st.cur{color:var(--ink);font-weight:600}
.ln{width:40px;height:2px;background:var(--line)}.ln.on{background:var(--brand)}
.grid{display:grid;grid-template-columns:1fr 380px;gap:28px;align-items:start}
.main{display:flex;flex-direction:column;gap:20px}
.box{border:1px solid var(--line);border-radius:22px;padding:22px;display:flex;flex-direction:column;gap:14px}
.box h2,.sum h2{font-size:19px}
.box-h{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
.lnk{background:none;border:0;color:var(--brand);font-size:14px;padding:0}
.two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.addrs{display:flex;flex-direction:column;gap:10px}
.addr,.pay{display:flex;gap:12px;align-items:center;border:1px solid var(--line2);border-radius:16px;padding:14px;cursor:pointer}
.addr.on,.pay.on{border-color:var(--brand);background:var(--soft2)}
.addr input,.pay input{width:20px;height:20px;accent-color:var(--brand)}
.addr span,.pay span{flex:1;display:flex;flex-direction:column;gap:3px}
.pay svg{color:var(--brand)}
.newaddr{display:flex;flex-direction:column;gap:14px;background:var(--soft);border-radius:16px;padding:16px}
.row{display:flex;gap:10px}
.sum{position:sticky;top:150px;background:var(--soft);border-radius:22px;padding:22px;display:flex;flex-direction:column;gap:12px}
.lines{display:flex;flex-direction:column;gap:12px;max-height:300px;overflow:auto}
.lines .ln{width:auto;height:auto;background:none;display:flex;gap:10px;align-items:center}
.th{position:relative;width:56px;height:56px;border-radius:12px;background:#fff;flex:none}
.th img{width:100%;height:100%;object-fit:contain}
.th i{position:absolute;top:-6px;left:-6px;min-width:20px;height:20px;border-radius:10px;background:var(--muted);color:#fff;font-style:normal;font-size:11px;display:flex;align-items:center;justify-content:center}
.nm{flex:1;font-size:13px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.coupon{display:flex;gap:8px}
.coupon input{flex:1;min-width:0;height:44px;border:1px solid var(--line2);border-radius:12px;padding:0 12px;background:#fff;outline:none}
.coupon .btn{min-height:44px;border-radius:12px;padding:0 14px}
.row-s{display:flex;justify-content:space-between;font-size:14px;color:var(--muted)}
.row-s.disc{color:var(--brand)}
.row-s.tot{font-size:19px;font-weight:600;color:var(--ink);border-top:1px solid var(--line2);padding-top:12px}
.go{min-height:54px;font-size:16px}
.err{color:#B3261E;font-size:13px;margin:0}
.empty{text-align:center;padding:60px 0;display:flex;flex-direction:column;gap:16px;align-items:center}
@media (max-width:900px){.grid{grid-template-columns:1fr}.sum{position:static}.two{grid-template-columns:1fr}}
</style>
