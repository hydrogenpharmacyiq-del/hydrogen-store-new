import { reactive, computed, watch } from 'vue'
import { api, getToken, setToken, setUnauthorizedHandler, unitPrice } from './api'
import { DEMO_AUTH } from './config'

const DEMO_KEY = 'hydrogen.demoUser'
const loadDemo = () => { if (!DEMO_AUTH) return null; try { return JSON.parse(localStorage.getItem(DEMO_KEY) || 'null') } catch { return null } }

const GUEST_KEY = 'hydrogen.guestCart'
const loadGuest = () => { try { return JSON.parse(localStorage.getItem(GUEST_KEY) || '[]') } catch { return [] } }

export const ui = reactive({ cartOpen: false, authOpen: false, authNext: null, toast: '', menuOpen: false })
let toastTimer
export function toast(msg) { ui.toast = msg; clearTimeout(toastTimer); toastTimer = setTimeout(() => (ui.toast = ''), 2600) }

export const auth = reactive({
  token: getToken(),
  user: loadDemo(),
  get isLoggedIn() { return !!this.token },
  // مسجّل (حساب حقيقي أو حساب تجريبي)
  get signedIn() { return !!this.token || !!this.user?.demo }
})

export const cart = reactive({
  guestLines: loadGuest(),
  serverLines: [],
  serverTotals: null,
  busyId: null,
  coupon: '',
  loading: false
})
watch(() => cart.guestLines, (v) => { try { localStorage.setItem(GUEST_KEY, JSON.stringify(v)) } catch {} }, { deep: true })

export const lines = computed(() =>
  auth.isLoggedIn
    ? cart.serverLines.map((l) => ({ product_id: l.product_id, quantity: Number(l.quantity), unit: Number(l.price), total: Number(l.total_price), product: l.product }))
    : cart.guestLines.map((l) => ({ product_id: l.product_id, quantity: l.quantity, unit: unitPrice(l.product), total: unitPrice(l.product) * l.quantity, product: l.product }))
)
export const cartCount = computed(() => lines.value.reduce((s, l) => s + l.quantity, 0))
export const subtotal = computed(() => lines.value.reduce((s, l) => s + l.total, 0))
export const qtyOf = (id) => lines.value.find((l) => l.product_id === id)?.quantity || 0

export async function fetchCart(params) {
  if (!auth.isLoggedIn) return
  cart.loading = true
  try {
    const r = await api.get('/get-cart', params)
    cart.serverLines = r.data || []
    cart.serverTotals = { products_price: r.products_price, delivery_price: r.delivery_price, coupon_discount: r.coupon_discount, total_price: r.total_price }
    return r
  } finally { cart.loading = false }
}

export async function setQty(product, qty) {
  const id = product.id ?? product.product_id
  cart.busyId = id
  try {
    if (auth.isLoggedIn) {
      if (qty <= 0) await api.post('/remove-from-cart', { product_id: id })
      else await api.post('/add-to-cart', { product_id: id, quantity: qty })
      await fetchCart(cart.coupon ? { coupon_code: cart.coupon } : undefined)
    } else {
      const i = cart.guestLines.findIndex((l) => l.product_id === id)
      if (qty <= 0) { if (i >= 0) cart.guestLines.splice(i, 1) }
      else if (i >= 0) cart.guestLines[i].quantity = qty
      else cart.guestLines.push({ product_id: id, quantity: qty, product: slim(product) })
    }
    return true
  } catch (e) { toast(e.message); return false } finally { cart.busyId = null }
}
const slim = (p) => ({ id: p.id, name: p.name, images: p.images, price: p.price, has_offer: p.has_offer, offer_price: p.offer_price, offer_percentage: p.offer_percentage, brand: p.brand ? { id: p.brand.id, name: p.brand.name } : null, quantity: p.quantity })

// إضافة للسلة: تنفتح السلة الجانبية مباشرة
export async function addToCart(product, n = 1) {
  if (Number(product.quantity) === 0) { toast('هذا المنتج غير متوفر حالياً'); return }
  const ok = await setQty(product, qtyOf(product.id) + n)
  if (ok) ui.cartOpen = true
}
export const removeFromCart = (product_id) => setQty({ id: product_id }, 0)

async function mergeGuest() {
  const g = [...cart.guestLines]
  await fetchCart()
  for (const l of g) {
    const s = cart.serverLines.find((x) => x.product_id === l.product_id)
    try { await api.post('/add-to-cart', { product_id: l.product_id, quantity: Math.max(l.quantity, Number(s?.quantity || 0)) }) } catch {}
  }
  if (g.length) { cart.guestLines = []; await fetchCart() }
}

export async function acceptLogin(res) {
  auth.token = res.token
  setToken(res.token)
  auth.user = res.userData || null
  await mergeGuest()
}
export async function login(phone, password) {
  const r = await api.post('/login', { phone_number: String(phone), password })
  await acceptLogin(r)
}
export const sendOtp = (phone, type = 'register') => api.post('/send-otp', { phone_number: String(phone), type })
export async function register({ full_name, phone_number, password, otp }) {
  const r = await api.post('/register', { full_name, phone_number: String(phone_number), password, otp: String(otp) })
  await acceptLogin(r)
}
export const forgetPassword = (phone_number, otp, new_password) => api.post('/forget-password', { phone_number, otp: String(otp), new_password, confirm_password: new_password })
// وضع تجريبي: يسجّل الزبون محلياً بدون السيرفر (السلة والطلب يمشون كضيف بنفس الاسم والرقم)
export function demoSignIn({ full_name, phone_number }) {
  auth.user = { demo: true, full_name: full_name || 'زبون هيدروجين', phone_number }
  try { localStorage.setItem(DEMO_KEY, JSON.stringify(auth.user)) } catch {}
}
export async function logout() {
  if (auth.user?.demo && !auth.token) { auth.user = null; try { localStorage.removeItem(DEMO_KEY) } catch {} ; return }
  try { await api.post('/logout') } catch {}
  clearAuth()
}
function clearAuth() { auth.token = ''; auth.user = null; setToken(''); cart.serverLines = []; cart.serverTotals = null }
setUnauthorizedHandler(clearAuth)

export async function initSession() {
  if (!auth.isLoggedIn) return
  try { const r = await api.get('/profile'); auth.user = r.data } catch {}
  try { await fetchCart() } catch {}
}
