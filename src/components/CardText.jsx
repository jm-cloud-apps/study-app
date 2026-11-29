import { parseInline } from '../lib/inline.js'

// Flashcards (and interview questions) are read at a glance, so their text is
// deliberately NOT full Markdown — see src/lib/inline.js for the small dialect
// we do support (`code`, **bold**, *italic*) and why.
//
// Everything else — including newlines, which the caller renders with
// `whitespace-pre-line` — is left exactly as written. Text is rendered as React
// children (never dangerouslySetInnerHTML), so content can't inject markup.

function render(tokens, prefix = '') {
  return tokens.map((t, i) => {
    const key = `${prefix}${i}`
    if (t.type === 'code') {
      return (
        <code key={key} className="rounded bg-fill/10 px-1 py-0.5 font-mono text-[0.9em] text-brand-soft">
          {t.text}
        </code>
      )
    }
    if (t.type === 'strong') {
      return (
        <strong key={key} className="font-semibold text-strong">
          {render(t.children, `${key}.`)}
        </strong>
      )
    }
    if (t.type === 'em') return <em key={key}>{t.text}</em>
    return <span key={key}>{t.text}</span>
  })
}

export default function CardText({ text }) {
  if (typeof text !== 'string' || !text) return null
  return <>{render(parseInline(text))}</>
}
