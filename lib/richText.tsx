// Tiny formatter for a workshop's "About" text, so text copied from the old
// site can keep its bold/italic words and links.
//
//   **bold**   _italic_   [label](url)   single newline = line break
//
// Paragraphs are separated by a blank line. Plain text with none of these
// markers renders exactly as before.
import type { ReactNode } from 'react'

const INLINE = /(\*\*[^*]+\*\*|_[^_]+_|\[[^\]]+\]\([^)]+\))/g

function renderLines(text: string, keyBase = 0): ReactNode[] {
  return text.split('\n').flatMap((line, j) => (j === 0 ? [line] : [<br key={`${keyBase}-${j}`} />, line]))
}

function renderInline(text: string): ReactNode[] {
  return text.split(INLINE).flatMap((part, i): ReactNode[] => {
    if (!part) return []
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return [<strong key={i}>{renderLines(part.slice(2, -2))}</strong>]
    }
    if (part.startsWith('_') && part.endsWith('_') && part.length > 2) {
      return [<em key={i}>{renderLines(part.slice(1, -1))}</em>]
    }
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part)
    if (link) return [<a key={i} href={link[2]}>{link[1]}</a>]
    return renderLines(part, i)
  })
}

// Inline-only version, for list items.
export function RichInline({ text }: { text: string }) {
  return <>{renderInline(text)}</>
}

export function RichText({ text }: { text: string }) {
  return (
    <>
      {text
        .split('\n\n')
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p, i) => (
          <p key={i}>{renderInline(p)}</p>
        ))}
    </>
  )
}

// Plain-text version (no markers) for excerpts and meta descriptions.
export function stripRichText(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/_([^_]+)_/g, '$1')
    .replace(/\s*\n+\s*/g, ' ')
    .trim()
}
