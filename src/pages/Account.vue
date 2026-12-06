<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import Icon from '../components/Icon.vue'
import { auth, ui, logout } from '../store'
const router = useRouter()
onMounted(() => { if (!auth.isLoggedIn) { ui.authNext = null; ui.authOpen = true } })
async function out() { await logout(); router.push('/') }
</script>
<template>
  <div class="container ac">
    <h1>حسابي</h1>
    <div v-if="auth.isLoggedIn" class="card">
      <span class="av"><Icon name="user" :size="28" /></span>
      <div><b>{{ auth.user?.full_name || 'أهلاً بك' }}</b><span class="muted" dir="ltr">{{ auth.user?.phone_number }}</span></div>
      <button class="btn ghost" @click="out"><Icon name="logout" :size="18" />تسجيل الخروج</button>
    </div>
    <div v-else class="card"><span class="muted">سجّل دخولك حتى تشوف حسابك</span><button class="btn" @click="ui.authOpen = true">تسجيل الدخول</button></div>
  </div>
</template>
<style scoped>
.ac{padding-top:28px;max-width:720px}
.ac h1{font-size:26px;margin-bottom:18px}
.card{border:1px solid var(--line);border-radius:22px;padding:22px;display:flex;align-items:center;gap:16px;flex-wrap:wrap}
.card>div{flex:1;display:flex;flex-direction:column;gap:4px}
.av{width:56px;height:56px;border-radius:50%;background:var(--tint);color:var(--brand);display:flex;align-items:center;justify-content:center}
</style>
