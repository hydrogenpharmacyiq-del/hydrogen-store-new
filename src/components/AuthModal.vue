<script setup>
import { ref, watch, computed } from 'vue'
import { useRouter } from 'vue-router'
import Icon from './Icon.vue'
import { ui, login, sendOtp, register, forgetPassword, toast, demoSignIn } from '../store'
import { DEMO_AUTH } from '../config'
import { normPhone, validPhone } from '../api'

const router = useRouter()
// phone → login | register → otp | forgot → reset
const step = ref('phone')
const phone = ref('')
const password = ref('')
const name = ref('')
const otp = ref('')
const err = ref('')
const busy = ref(false)
const timer = ref(0)
let iv
const forCheckout = computed(() => ui.authNext === 'checkout')

watch(() => ui.authOpen, (o) => { if (o) { step.value = 'phone'; err.value = ''; otp.value = ''; password.value = '' } })

function startTimer() { timer.value = 60; clearInterval(iv); iv = setInterval(() => { timer.value--; if (timer.value <= 0) clearInterval(iv) }, 1000) }
function close() { ui.authOpen = false }
function done() {
  ui.authOpen = false
  toast('أهلاً بك! تم تسجيل الدخول')
  if (ui.authNext === 'checkout') router.push({ name: 'checkout' })
  ui.authNext = null
}
function guest() { ui.authOpen = false; ui.authNext = null; router.push({ name: 'checkout' }) }

async function run(fn) { err.value = ''; busy.value = true; try { await fn() } catch (e) { err.value = e.message } finally { busy.value = false } }

const goPhone = () => {
  if (!validPhone(phone.value)) { err.value = 'أدخل رقم عراقي من 11 رقم يبدأ بـ 07'; return }
  err.value = ''; phone.value = normPhone(phone.value)
  // تجريبي: بعد الرقم مباشرة شاشة رمز التحقق (مثل لافندر)
  if (DEMO_AUTH) { otp.value = ''; startTimer(); step.value = 'otp'; return }
  step.value = 'login'
}
const demoCode = () => { if (!/^\d{5}$/.test(otp.value)) throw new Error('اكتب رمز التحقق المكوّن من 5 أرقام') }
const doLogin = () => run(async () => {
  if (DEMO_AUTH) { if (!password.value) throw new Error('اكتب كلمة المرور'); demoSignIn({ phone_number: phone.value }); return done() }
  await login(phone.value, password.value); done()
})
const doRegisterOtp = () => run(async () => {
  if (name.value.trim().length < 2) throw new Error('اكتب اسمك')
  if (password.value.length < 8) throw new Error('كلمة المرور 8 أحرف على الأقل')
  if (!DEMO_AUTH) await sendOtp(phone.value, 'register')
  otp.value = ''; startTimer(); step.value = 'otp'
})
const doRegister = () => run(async () => {
  if (DEMO_AUTH) { demoCode(); demoSignIn({ full_name: name.value.trim(), phone_number: phone.value }); return done() }
  await register({ full_name: name.value.trim(), phone_number: phone.value, password: password.value, otp: otp.value }); done() })
const doForgotOtp = () => run(async () => { if (!DEMO_AUTH) await sendOtp(phone.value, 'forget_password'); otp.value = ''; startTimer(); password.value = ''; step.value = 'reset' })
const doReset = () => run(async () => {
  if (password.value.length < 8) throw new Error('كلمة المرور 8 أحرف على الأقل')
  if (DEMO_AUTH) { demoCode(); demoSignIn({ phone_number: phone.value }); return done() }
  await forgetPassword(phone.value, otp.value, password.value)
  await login(phone.value, password.value); done()
})
const resend = (type) => run(async () => { if (!DEMO_AUTH) await sendOtp(phone.value, type); startTimer() })
</script>

<template>
  <Transition name="fade">
    <div v-if="ui.authOpen" class="wrap" @click.self="close" @keydown.esc="close">
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="auth-t">
        <div class="m-head">
          <button v-if="step !== 'phone'" class="icon-btn" aria-label="رجوع" @click="step = 'phone'; err = ''"><Icon name="chevR" :size="18" /></button>
          <h2 id="auth-t">{{ { phone: 'تسجيل الدخول', login: 'أدخل كلمة المرور', register: 'حساب جديد', otp: 'رمز التحقق', reset: 'كلمة مرور جديدة' }[step] }}</h2>
          <button class="icon-btn" aria-label="إغلاق" @click="close"><Icon name="x" :size="18" /></button>
        </div>
        <div class="bar"></div>

        <form v-if="step === 'phone'" class="m-body" @submit.prevent="goPhone">
          <label class="field">رقم الموبايل
            <div class="ph">
              <span class="cc" dir="ltr">+964</span>
              <input v-model="phone" dir="ltr" inputmode="tel" autocomplete="tel" placeholder="07XX XXX XXXX" autofocus>
              <button class="go" aria-label="متابعة"><Icon name="chevL" :size="18" /></button>
            </div>
            <small class="muted hint">أدخل رقمك العراقي الذي يبدأ بـ 07</small>
          </label>
          <p v-if="err" class="err">{{ err }}</p>
          <template v-if="forCheckout">
            <div class="or"><span></span>أو<span></span></div>
            <button type="button" class="btn ghost block" @click="guest">أكمل الطلب كضيف بدون حساب</button>
          </template>
        </form>

        <form v-else-if="step === 'login'" class="m-body" @submit.prevent="doLogin">
          <p class="muted">الرقم <b dir="ltr">{{ phone }}</b></p>
          <label class="field">كلمة المرور<input v-model="password" type="password" autocomplete="current-password" autofocus></label>
          <p v-if="err" class="err">{{ err }}</p>
          <button class="btn block" :disabled="busy || !password">دخول</button>
          <div class="links">
            <button type="button" class="lnk" @click="step = 'register'; err = ''; password = ''">ما عندك حساب؟ سوّي حساب جديد</button>
            <button type="button" class="lnk" :disabled="busy" @click="doForgotOtp">نسيت كلمة المرور؟</button>
          </div>
        </form>

        <form v-else-if="step === 'register'" class="m-body" @submit.prevent="doRegisterOtp">
          <p class="muted">الرقم <b dir="ltr">{{ phone }}</b></p>
          <label class="field">الاسم الكامل<input v-model="name" autocomplete="name" autofocus></label>
          <label class="field">كلمة المرور<input v-model="password" type="password" autocomplete="new-password" placeholder="8 أحرف على الأقل"></label>
          <p v-if="err" class="err">{{ err }}</p>
          <button class="btn block" :disabled="busy">إرسال رمز التحقق</button>
        </form>

        <form v-else-if="step === 'otp'" class="m-body" @submit.prevent="doRegister">
          <p class="muted">أرسلنا رمز التحقق (5 أرقام) على <b>واتساب</b> للرقم <b dir="ltr">{{ phone }}</b></p>
          <p v-if="DEMO_AUTH" class="demo">نسخة تجريبية: الرمز يوصل على واتساب بالنسخة النهائية. هسه اكتب أي 5 أرقام (مثلاً 12345).</p>
          <label class="field">رمز التحقق<input v-model="otp" class="otp" dir="ltr" inputmode="numeric" autocomplete="one-time-code" maxlength="5" autofocus></label>
          <p v-if="err" class="err">{{ err }}</p>
          <button class="btn block" :disabled="busy || !otp">تأكيد وإنشاء الحساب</button>
          <button type="button" class="lnk c" :disabled="timer > 0 || busy" @click="resend('register')">{{ timer > 0 ? `إعادة الإرسال بعد ${timer} ثانية` : 'إعادة إرسال الرمز' }}</button>
        </form>

        <form v-else-if="step === 'reset'" class="m-body" @submit.prevent="doReset">
          <p class="muted">أرسلنا رمز التحقق (5 أرقام) على <b>واتساب</b> للرقم <b dir="ltr">{{ phone }}</b></p>
          <p v-if="DEMO_AUTH" class="demo">نسخة تجريبية: الرمز يوصل على واتساب بالنسخة النهائية. هسه اكتب أي 5 أرقام (مثلاً 12345).</p>
          <label class="field">رمز التحقق<input v-model="otp" class="otp" dir="ltr" inputmode="numeric" autocomplete="one-time-code" maxlength="5"></label>
          <label class="field">كلمة المرور الجديدة<input v-model="password" type="password" autocomplete="new-password"></label>
          <p v-if="err" class="err">{{ err }}</p>
          <button class="btn block" :disabled="busy || !otp">حفظ ودخول</button>
          <button type="button" class="lnk c" :disabled="timer > 0 || busy" @click="resend('forget_password')">{{ timer > 0 ? `إعادة الإرسال بعد ${timer} ثانية` : 'إعادة إرسال الرمز' }}</button>
        </form>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.wrap{position:fixed;inset:0;z-index:70;background:rgba(31,42,42,.42);display:flex;align-items:center;justify-content:center;padding:16px}
.modal{width:min(460px,100%);background:#fff;border-radius:24px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.18)}
.m-head{display:flex;align-items:center;gap:8px;padding:16px 18px}
.m-head h2{flex:1;text-align:center;font-size:18px}
.icon-btn{width:40px;height:40px;border-radius:50%;border:0;background:var(--soft);display:flex;align-items:center;justify-content:center}
.bar{height:3px;background:var(--brand)}
.m-body{padding:22px 24px 26px;display:flex;flex-direction:column;gap:14px}
.m-body p{margin:0}
.ph{display:flex;gap:8px;align-items:center;position:relative}
.cc{height:50px;padding:0 12px;border:1px solid var(--line2);border-radius:14px;display:flex;align-items:center;font-weight:500;white-space:nowrap}
.ph input{padding-left:56px!important;padding-inline-end:14px!important;border:1.5px solid var(--brand)!important;font-size:17px!important;letter-spacing:1px}
.go{position:absolute;left:6px;width:40px;height:40px;border-radius:12px;border:0;background:var(--brand);color:#fff;display:flex;align-items:center;justify-content:center}
.hint{font-weight:400;font-size:12px}
.err{color:#B3261E;font-size:13px}
.or{display:flex;align-items:center;gap:12px;color:var(--muted);font-size:13px}
.or span{flex:1;height:1px;background:var(--line)}
.links{display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px}
.lnk{background:none;border:0;color:var(--brand);font-size:14px;padding:6px 0;min-height:36px}
.lnk:disabled{color:var(--muted)}
.lnk.c{align-self:center}
.otp{text-align:center;font-size:24px!important;letter-spacing:10px}
.fade-enter-active,.fade-leave-active{transition:opacity .2s}
.fade-enter-from,.fade-leave-to{opacity:0}
@media (max-width:760px){.wrap{align-items:center;padding:16px}.modal{border-radius:22px}.m-body{padding:20px 18px 22px}}
.demo{background:#FFF7E6;border:1px dashed #E0B45A;color:#7A5A12;border-radius:12px;padding:10px 12px;font-size:13px;line-height:1.7;margin:0}
</style>
