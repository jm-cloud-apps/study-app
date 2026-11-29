import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { scrollToElement, slugify, stickyTopOffset } from '../lib/scroll.js'

// "On this page" for a lesson: its `##` headings as a list of jumps.
//
// Two shapes of the same list: a sticky sidebar from `lg` up, with the section
// you're reading highlighted, and a collapsed "Contents" disclosure on smaller
// screens, where a sidebar has nowhere to go. Jumps scroll with JS (see
// lib/scroll.js) because the router owns the URL hash.

// The title line is rendered on its own so the phone "Contents" disclosure can
// sit between the title and the first section, where you'd look for it.
export function splitTitle(markdown) {
  const m = markdown.match(/^\s*(#\s+[^\n]+)\n?([\s\S]*)$/)
  return m ? { title: m[1], body: m[2] } : { title: '', body: markdown }
}

// Build "On this page" from the rendered `##` headings, giving each an id to
// jump to. Read back from the DOM rather than re-parsed from the Markdown, so
// the list always matches what's on screen, inline code and all. `content`
// is whatever the body was rendered from: a new value means a new page.
export function useSectionHeadings(bodyRef, content) {
  const [headings, setHeadings] = useState([])
  useLayoutEffect(() => {
    const root = bodyRef.current
    if (!root) {
      setHeadings([])
      return
    }
    const seen = new Map()
    const found = [...root.querySelectorAll('h2')].map((el) => {
      const text = el.textContent.trim()
      const base = slugify(text)
      const n = (seen.get(base) || 0) + 1
      seen.set(base, n)
      el.id = n === 1 ? base : `${base}-${n}`
      return { id: el.id, text }
    })
    setHeadings(found)
  }, [bodyRef, content])
  return headings
}

function useActiveHeading(headings) {
  const [active, setActive] = useState(headings[0]?.id || null)
  useEffect(() => {
    if (headings.length === 0) return undefined
    let frame = 0
    const update = () => {
      frame = 0
      const line = stickyTopOffset() + 32
      let current = headings[0].id
      for (const h of headings) {
        const el = document.getElementById(h.id)
        if (el && el.getBoundingClientRect().top <= line) current = h.id
      }
      setActive(current)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [headings])
  return active
}

function jump(id) {
  scrollToElement(document.getElementById(id))
}

export function ContentsSidebar({ headings }) {
  const active = useActiveHeading(headings)
  if (headings.length < 2) return null
  return (
    <nav aria-label="On this page" className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto pb-4">
      <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">On this page</div>
      <ul className="space-y-0.5 border-l border-line/10 text-sm">
        {headings.map((h) => {
          const isActive = h.id === active
          return (
            <li key={h.id}>
              <button
                onClick={() => jump(h.id)}
                aria-current={isActive ? 'location' : undefined}
                className={`-ml-px block w-full border-l-2 py-1.5 pl-3 pr-2 text-left leading-snug transition ${
                  isActive
                    ? 'border-brand font-medium text-strong'
                    : 'border-transparent text-muted hover:border-line/20 hover:text-body'
                }`}
              >
                {h.text}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export function ContentsDisclosure({ headings }) {
  const ref = useRef(null)
  if (headings.length < 2) return null
  return (
    <details ref={ref} className="group mb-6 rounded-2xl border border-line/10 bg-surface">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-2xl px-4 py-3 text-sm hover:bg-fill/5 [&::-webkit-details-marker]:hidden">
        <span className="font-medium text-body">Contents</span>
        <span className="text-faint">· {headings.length} sections</span>
        <span aria-hidden="true" className="ml-auto text-xs text-faint transition group-open:rotate-180">
          ▼
        </span>
      </summary>
      <nav aria-label="Contents" className="border-t border-line/10 px-2 py-2">
        <ol className="text-sm">
          {headings.map((h, i) => (
            <li key={h.id}>
              <button
                onClick={() => {
                  if (ref.current) ref.current.open = false
                  jump(h.id)
                }}
                className="flex w-full items-baseline gap-3 rounded-lg px-2 py-2.5 text-left text-body hover:bg-fill/5"
              >
                <span className="w-5 shrink-0 text-right text-xs tabular-nums text-faint">{i + 1}</span>
                <span>{h.text}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>
    </details>
  )
}
