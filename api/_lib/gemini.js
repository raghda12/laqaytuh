import fs from 'node:fs'
import path from 'node:path'
import { GoogleGenAI } from '@google/genai'

const DEFAULT_MODEL = 'gemini-2.5-flash'
const skillCache = new Map()

// يقرأ ملف SKILL.md ويحذف الـ frontmatter ليُستخدم كـ systemInstruction
export function loadSkill(name) {
  if (skillCache.has(name)) return skillCache.get(name)
  const file = path.join(process.cwd(), 'skills', name, 'SKILL.md')
  const raw = fs.readFileSync(file, 'utf8')
  const body = raw.replace(/^﻿?---\r?\n[\s\S]*?\r?\n---\r?\n?/, '').trim()
  skillCache.set(name, body)
  return body
}

export class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

export async function callGemini({ skill, contents }) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    throw new ApiError(500, 'الخادم غير مهيأ: مفتاح GEMINI_API_KEY غير موجود.')
  }
  const ai = new GoogleGenAI({ apiKey })
  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL

  let response
  try {
    response = await ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction: loadSkill(skill),
        responseMimeType: 'application/json',
        temperature: 0.2,
      },
    })
  } catch (err) {
    const status = err?.status || err?.code
    const msg = String(err?.message || '')
    logError('Gemini request failed', err, apiKey)
    if (status === 401 || status === 403 || /API_KEY_INVALID|API key not valid/i.test(msg)) {
      throw new ApiError(502, 'مفتاح خدمة الذكاء الاصطناعي على الخادم غير صالح.')
    }
    if (status === 404) throw new ApiError(502, `النموذج "${model}" غير متاح. تحقق من قيمة GEMINI_MODEL.`)
    if (status === 429) throw new ApiError(429, 'تم تجاوز حد الاستخدام لخدمة الذكاء الاصطناعي. حاول بعد قليل.')
    if (status === 503) throw new ApiError(503, 'خدمة الذكاء الاصطناعي مشغولة حالياً. حاول بعد قليل.')
    if (status === 400) throw new ApiError(400, 'رفضت خدمة الذكاء الاصطناعي الطلب. تأكد من صحة الصورة أو البيانات.')
    throw new ApiError(502, 'تعذّر الاتصال بخدمة الذكاء الاصطناعي. حاول مرة أخرى.')
  }

  const text = response?.text
  if (!text) throw new ApiError(502, 'لم تُرجع خدمة الذكاء الاصطناعي أي نتيجة.')
  try {
    return JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, ''))
  } catch {
    throw new ApiError(502, 'تعذّر قراءة رد خدمة الذكاء الاصطناعي.')
  }
}

// تسجيل الأخطاء بدون كشف المفتاح أبداً
export function logError(label, err, secret = process.env.GEMINI_API_KEY) {
  let msg = String(err?.message || err)
  if (secret) msg = msg.split(secret).join('[REDACTED]')
  console.error(`[laqaytuh] ${label}: ${msg.slice(0, 500)}`)
}

export function handle(fn) {
  return async (req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.setHeader('Cache-Control', 'no-store')
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST')
      return res.status(405).json({ error: 'الطريقة غير مسموحة. استخدم POST.' })
    }
    try {
      let body = req.body
      if (typeof body === 'string') {
        try {
          body = JSON.parse(body)
        } catch {
          throw new ApiError(400, 'صيغة الطلب غير صحيحة (JSON).')
        }
      }
      if (!body || typeof body !== 'object') throw new ApiError(400, 'الطلب فارغ.')
      const result = await fn(body)
      return res.status(200).json(result)
    } catch (err) {
      if (err instanceof ApiError) return res.status(err.status).json({ error: err.message })
      logError('Unhandled error', err)
      return res.status(500).json({ error: 'حدث خطأ غير متوقع في الخادم.' })
    }
  }
}

export const str = (v, max = 500) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
