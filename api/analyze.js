import { ApiError, callGemini, handle, str } from './_lib/gemini.js'

const MAX_IMAGE_BYTES = 4 * 1024 * 1024 // ~4MB
const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']
const CATEGORIES = ['هاتف', 'محفظة', 'مفاتيح', 'حقيبة', 'أوراق ثبوتية', 'مجوهرات', 'ملابس', 'إلكترونيات', 'أدوات شخصية', 'أخرى']

export default handle(async (body) => {
  let { imageBase64, mimeType, userText } = body

  if (typeof imageBase64 !== 'string' || !imageBase64) {
    throw new ApiError(400, 'لم تُرسل أي صورة.')
  }
  // قبول data URL أيضاً
  const dataUrl = imageBase64.match(/^data:([^;]+);base64,([\s\S]*)$/)
  if (dataUrl) {
    mimeType = mimeType || dataUrl[1]
    imageBase64 = dataUrl[2]
  }
  imageBase64 = imageBase64.replace(/\s/g, '')
  if (!ALLOWED_MIME.includes(mimeType)) {
    throw new ApiError(400, 'نوع الصورة غير مدعوم. استخدم JPG أو PNG أو WEBP.')
  }
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(imageBase64)) {
    throw new ApiError(400, 'بيانات الصورة غير صالحة.')
  }
  const bytes = Math.floor((imageBase64.length * 3) / 4)
  if (bytes > MAX_IMAGE_BYTES) {
    throw new ApiError(413, 'حجم الصورة كبير جداً. الحد الأقصى حوالي 4 ميغابايت.')
  }

  const note = str(userText, 1000)
  const parts = [
    { inlineData: { mimeType, data: imageBase64 } },
    { text: note ? `نص كتبه المستخدم عن الغرض:\n${note}` : 'حلّل الغرض في الصورة.' },
  ]

  const out = await callGemini({ skill: 'image-analysis', contents: [{ role: 'user', parts }] })
  return normalize(out)
})

// ضمان أن الرد يطابق الصيغة المحددة في الـ Skill
function normalize(o = {}) {
  const nullable = (v) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, 120) : null)
  const conf = Number(o.confidence)
  return {
    category: CATEGORIES.includes(o.category) ? o.category : 'أخرى',
    color: nullable(o.color),
    brand: nullable(o.brand),
    description_ar: str(o.description_ar, 400),
    distinctive_features: Array.isArray(o.distinctive_features)
      ? o.distinctive_features
          .filter((f) => typeof f === 'string' && f.trim())
          .map((f) => f.trim().slice(0, 150))
          .slice(0, 8)
      : [],
    contains_sensitive_info: o.contains_sensitive_info === true,
    confidence: Number.isFinite(conf) ? Math.min(1, Math.max(0, conf)) : 0,
  }
}
