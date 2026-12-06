import { reactive } from 'vue'
import { cached } from './api'

export const site = reactive({ info: null, home: null, cats: [], countries: [] })

export async function loadInfo() {
  if (site.info) return site.info
  try { const r = await cached('/info', null, 3600000); site.info = r.data } catch {}
  return site.info
}
export async function loadHome() {
  const r = await cached('/home', null, 120000)
  site.home = r.data
  site.cats = (r.data?.categories || []).filter((c) => c.type === 'main' || !c.main_category_id)
  return site.home
}
export async function loadCities() {
  if (site.countries.length) return site.countries
  const r = await cached('/countries', null, 3600000)
  site.countries = r.data || []
  return site.countries
}
export const waLink = (text) => {
  const n = String(site.info?.whatsapp || site.info?.phone || '').replace(/[^\d]/g, '').replace(/^0/, '964')
  return n ? `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ''}` : ''
}
