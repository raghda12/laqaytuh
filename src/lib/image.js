const MAX_INPUT_BYTES = 20 * 1024 * 1024

// يضغط الصورة إلى حد أقصى 800px ويعيدها كـ JPEG data URL
export async function compressImage(file, maxSize = 800, quality = 0.78) {
  if (!file.type.startsWith('image/')) throw new Error('الملف المختار ليس صورة.')
  if (file.size > MAX_INPUT_BYTES) throw new Error('الصورة كبيرة جداً (أكثر من 20 ميغابايت).')

  let bitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    bitmap = await loadViaImgTag(file)
  }

  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height))
  const w = Math.round(bitmap.width * scale)
  const h = Math.round(bitmap.height * scale)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, w, h)
  ctx.drawImage(bitmap, 0, 0, w, h)
  bitmap.close?.()
  return canvas.toDataURL('image/jpeg', quality)
}

function loadViaImgTag(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('تعذّر قراءة الصورة. جرّب صورة بصيغة JPG أو PNG.'))
    }
    img.src = url
  })
}

export function splitDataUrl(dataUrl) {
  const m = /^data:([^;]+);base64,(.*)$/.exec(dataUrl || '')
  return m ? { mimeType: m[1], imageBase64: m[2] } : null
}
