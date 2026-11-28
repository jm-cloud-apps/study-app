import { useEffect, useState } from 'react'
import { readTheme, setTheme, watchSystemTheme } from '../lib/theme.js'
import { RING } from './nav.jsx'

// A three-way segmented control rather than a single sun/moon button, because
// "follow my system" is a real preference and a two-state toggle silently
// throws it away the first time you tap it.
//
// On a phone the segmented control doesn't fit beside the logo, search and
// streak, so below `sm` it collapses to ONE button that steps through all
// three states (light → dark → system). Nothing is lost: "system" is still a
// stop on the cycle, and the label always says what you're on and what's next.
const OPTIONS = [
  { value: 'light', label: 'Light', icon: '☀️' },
  { value: 'system', label: 'System', icon: '💻' },
  { value: 'dark', label: 'Dark', icon: '🌙' },
]

const CYCLE = ['light', 'dark', 'system']
const byValue = Object.fromEntries(OPTIONS.map((o) => [o.value, o]))

export default function ThemeToggle() {
  const [theme, setLocal] = useState(readTheme)

  // Keep following the OS while the choice is "system".
  useEffect(() => watchSystemTheme(() => setLocal(readTheme())), [])

  const choose = (value) => setLocal(setTheme(value))

  const current = byValue[theme] || byValue.system
  const next = byValue[CYCLE[(CYCLE.indexOf(theme) + 1) % CYCLE.length]]

  return (
    <>
      <button
        type="button"
        onClick={() => choose(next.value)}
        aria-label={`Colour theme: ${current.label}. Switch to ${next.label}.`}
        title={`${current.label} theme — tap for ${next.label.toLowerCase()}`}
        className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line/10 bg-fill/5 text-base transition hover:bg-fill/10 sm:hidden ${RING}`}
      >
        <span aria-hidden="true">{current.icon}</span>
      </button>

      <div
        role="radiogroup"
        aria-label="Colour theme"
        className="hidden items-center gap-0.5 rounded-full border border-line/10 bg-fill/5 p-0.5 sm:flex"
      >
        {OPTIONS.map((opt) => {
          const active = theme === opt.value
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={active}
              title={`${opt.label} theme`}
              onClick={() => choose(opt.value)}
              className={`grid h-7 w-7 place-items-center rounded-full text-xs transition ${RING} ${
                active ? 'bg-fill/10 shadow-sm' : 'opacity-50 hover:opacity-100'
              }`}
            >
              <span aria-hidden="true">{opt.icon}</span>
              <span className="sr-only">{opt.label}</span>
            </button>
          )
        })}
      </div>
    </>
  )
}
