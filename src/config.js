// إعدادات المتجر — عدّلها حسب الصيدلية
export const SITE = 'https://hydrogenn-iq.com'          // موقع الصور (uploads)
export const API_BASE = import.meta.env.VITE_API_BASE || '/api'
// وضع تجريبي للتسجيل: أي رقم وأي رمز تحقق يمشي، بدون إرسال للسيرفر. للإيقاف: VITE_DEMO_AUTH=0
export const DEMO_AUTH = import.meta.env.VITE_DEMO_AUTH !== '0'
export const FREE_SHIPPING_FROM = 0                     // حد التوصيل المجاني بالدينار (0 = بدون)
// رقم الهاتف والواتساب يُقرأ تلقائياً من لوحة التحكم (/api/info)
