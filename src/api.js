import { API_BASE, SITE } from './config'

const TOKEN_KEY = 'hydrogen.token'
export const getToken = () => { try { return localStorage.getItem(TOKEN_KEY) || '' } catch { return '' } }
export const setToken = (t) => { try { t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY) } catch {} }

export class ApiError extends Error { constructor(m, status, body) { super(m); this.status = status; this.body = body } }

function query(p) {
  if (!p) return ''
  const s = new URLSearchParams()
  for (const [k, v] of Object.entries(p)) if (v !== null && v !== undefined && v !== '') s.append(k, v)
  const q = s.toString()
  return q ? `?${q}` : ''
}
function message(b, fallback) {
  if (!b) return fallback
  if (typeof b.error === 'string') return b.error
  if (b.error?.message) return b.error.message
  if (b.message && b.status !== 'success') return b.message
  if (b.errors) { const f = Object.values(b.errors)[0]; if (Array.isArray(f) && f[0]) return f[0] }
  return fallback
}
let onUnauthorized = () => {}
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn }

async function request(method, path, { params, body } = {}) {
  const headers = { Accept: 'application/json' }
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`
  let payload
  if (body !== undefined) { headers['Content-Type'] = 'application/json'; payload = JSON.stringify(body) }
  let res
  try { res = await fetch(API_BASE + path + query(params), { method, headers, body: payload }) }
  catch { throw new ApiError('تعذّر الاتصال بالخادم، تحقّق من الإنترنت وحاول مجدداً.', 0) }
  let data = null
  try { data = await res.json() } catch {}
  if (res.status === 401) { if (token) onUnauthorized(); throw new ApiError(message(data, 'يرجى تسجيل الدخول للمتابعة.'), 401, data) }
  if (!res.ok || (data && data.status === 'error')) throw new ApiError(message(data, 'حدث خطأ غير متوقع، حاول مرة أخرى.'), res.status, data)
  return data
}
export const api = {
  get: (p, params) => request('GET', p, { params }),
  post: (p, body) => request('POST', p, { body })
}

// كاش بسيط للطلبات اللي ما تتغير كثير
const cache = new Map()
export async function cached(path, params, maxAge = 300000) {
  const key = path + query(params)
  const hit = cache.get(key)
  if (hit && Date.now() - hit.t < maxAge) return hit.data
  const data = await api.get(path, params)
  cache.set(key, { t: Date.now(), data })
  return data
}

export function img(path) {
  if (!path) return ''
  if (/^https?:\/\//i.test(path)) return path
  const p = path.startsWith('/') ? path : `/${path}`
  return SITE + encodeURI(decodeURI(p))
}
export const firstImage = (p) => img(Array.isArray(p?.images) ? p.images[0] : p?.images)

const nf = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })
export const money = (v) => (Number.isFinite(Number(v)) ? `${nf.format(Number(v))} د.ع` : '')
export const num = (v) => nf.format(Number(v) || 0)

export const unitPrice = (p) => (p ? (Number(p.has_offer) === 1 && p.offer_price != null ? Number(p.offer_price) : Number(p.price)) : 0)
export function discountPct(p) {
  if (!p || Number(p.has_offer) !== 1) return 0
  if (p.offer_percentage) return Math.round(Number(p.offer_percentage))
  const a = Number(p.price), b = Number(p.offer_price)
  return !a || !b || b >= a ? 0 : Math.round(((a - b) / a) * 100)
}

// رقم عراقي: 07XXXXXXXXX
export function normPhone(v) {
  let d = String(v || '').replace(/[^\d]/g, '')
  d = d.replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c))
  if (d.startsWith('964')) d = '0' + d.slice(3)
  if (d.startsWith('7')) d = '0' + d
  return d
}
export const validPhone = (v) => /^07\d{9}$/.test(normPhone(v))
