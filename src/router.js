import { createRouter, createWebHistory } from 'vue-router'
import Home from './pages/Home.vue'

export default createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior: (to, from, saved) => saved || { top: 0 },
  routes: [
    { path: '/', name: 'home', component: Home },
    { path: '/products', name: 'products', component: () => import('./pages/Listing.vue') },
    { path: '/offers', redirect: { name: 'products', query: { has_offer: 1 } } },
    { path: '/category/:id', name: 'category', component: () => import('./pages/Listing.vue') },
    { path: '/brand/:id', name: 'brand', component: () => import('./pages/Listing.vue') },
    { path: '/product/:id', name: 'product', component: () => import('./pages/Product.vue') },
    { path: '/cart', name: 'cart', component: () => import('./pages/Cart.vue') },
    { path: '/checkout', name: 'checkout', component: () => import('./pages/Checkout.vue') },
    { path: '/order-placed', name: 'order-placed', component: () => import('./pages/OrderPlaced.vue') },
    { path: '/account', name: 'account', component: () => import('./pages/Account.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ]
})
