// Cloudflare Pages Function: يمرر كل طلبات /api/* لسيرفر هيدروجين (بدل بروكسي Netlify)
const UPSTREAM = 'https://hydrogenn-iq.com'

export async function onRequest({ request }) {
  const url = new URL(request.url)
  const target = UPSTREAM + url.pathname + url.search
  const headers = new Headers(request.headers)
  headers.delete('host')
  headers.delete('cf-connecting-ip')
  const init = { method: request.method, headers, redirect: 'manual' }
  if (!['GET', 'HEAD'].includes(request.method)) init.body = await request.arrayBuffer()
  const res = await fetch(target, init)
  const out = new Response(res.body, res)
  out.headers.delete('access-control-allow-origin')
  return out
}
