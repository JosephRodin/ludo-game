'use client'

import { useRef } from 'react'

interface Props {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  minHeight?: string
  name?: string
}

// A textarea with Bold / Italic / Link buttons. They wrap the selected text
// in the light markup the public page understands (**bold**, _italic_,
// [label](url)); see lib/richText.tsx.
export default function RichTextarea({ value, onChange, placeholder, minHeight = '120px', name }: Props) {
  const ref = useRef<HTMLTextAreaElement>(null)

  const wrap = (before: string, after: string, fallback: string) => {
    const el = ref.current
    if (!el) return
    const { selectionStart: start, selectionEnd: end } = el
    const selected = value.slice(start, end) || fallback
    const next = value.slice(0, start) + before + selected + after + value.slice(end)
    onChange(next)
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(start + before.length, start + before.length + selected.length)
    })
  }

  const addLink = () => {
    const url = window.prompt('Link address (https://… or /workshops/…)')
    if (!url) return
    wrap('[', `](${url.trim()})`, 'link text')
  }

  const btn: React.CSSProperties = { minWidth: '34px', padding: '4px 10px' }

  return (
    <div>
      <div style={{ display: 'flex', gap: '6px', marginBottom: '6px' }}>
        <button type="button" className="dash-btn dash-btn-outline dash-btn-sm" style={{ ...btn, fontWeight: 800 }} onClick={() => wrap('**', '**', 'bold text')} title="Bold (**text**)">
          B
        </button>
        <button type="button" className="dash-btn dash-btn-outline dash-btn-sm" style={{ ...btn, fontStyle: 'italic' }} onClick={() => wrap('_', '_', 'italic text')} title="Italic (_text_)">
          I
        </button>
        <button type="button" className="dash-btn dash-btn-outline dash-btn-sm" style={btn} onClick={addLink} title="Link">
          Link
        </button>
      </div>
      <textarea
        ref={ref}
        name={name}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{ minHeight }}
      />
    </div>
  )
}
