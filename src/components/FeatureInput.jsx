import { useState } from 'react'
import Icon from './Icon.jsx'
import { inputCls } from './ui.jsx'

// إدخال المميزات المميِّزة كوسوم قابلة للحذف
export default function FeatureInput({ id, value, onChange }) {
  const [draft, setDraft] = useState('')

  const add = () => {
    const v = draft.trim()
    if (v && !value.includes(v)) onChange([...value, v])
    setDraft('')
  }

  return (
    <div>
      <div className="flex gap-2">
        <input
          id={id}
          className={inputCls}
          value={draft}
          placeholder="ملصق على الظهر، خدش قرب الزاوية..."
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              add()
            }
          }}
        />
        <button
          type="button"
          onClick={add}
          disabled={!draft.trim()}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-line bg-white px-3 font-bold text-ink hover:border-leaf-600 disabled:opacity-40"
        >
          <Icon name="plus" className="size-4" /> أضف
        </button>
      </div>
      {value.length > 0 && (
        <ul className="mt-2.5 flex flex-wrap gap-2">
          {value.map((f) => (
            <li key={f} className="flex items-center gap-1 rounded-md bg-manila py-1 ps-2.5 pe-1 text-sm text-ink">
              {f}
              <button
                type="button"
                onClick={() => onChange(value.filter((x) => x !== f))}
                className="grid size-6 place-items-center rounded text-ink-soft hover:bg-black/5 hover:text-ink"
                aria-label={`احذف: ${f}`}
              >
                <Icon name="x" className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
