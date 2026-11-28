import { Link, useLocation } from 'react-router-dom'
import { ALL_FLASHCARDS } from '../content/loadContent.js'
import { getCardStats } from '../lib/progress.js'
import { NAV, NavIcon, RING } from './nav.jsx'

// Phone-only tab bar (< sm). On a phone the header has room for the logo and
// a couple of controls, not for three nav links as well; a bar at the bottom is
// where thumbs already are.
//
// It steps aside during a flashcard session: FlashcardsPage sets
// `document.body.dataset.focus = 'session'` while you're answering cards, and
// the `[body[data-focus=session]_&]:hidden` variant hides the bar for exactly
// as long as that attribute is there — no state to keep in sync.
export default function BottomNav({ onOpenSearch, searchOpen }) {
  const { pathname } = useLocation()
  // Reviews only: cards you've studied whose date has come. Never-seen cards
  // aren't "due", or the badge would read 1,000+ on day one and mean nothing.
  const { reviews } = getCardStats(ALL_FLASHCARDS)

  const item = (active) =>
    `relative flex min-h-[56px] flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-medium transition ${RING} ${
      active ? 'text-brand' : 'text-muted hover:text-body'
    }`

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line/10 bg-ink/90 pb-[env(safe-area-inset-bottom)] backdrop-blur print:hidden sm:hidden [body[data-focus=session]_&]:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-4 gap-1 px-2">
        {NAV.map((n) => {
          const active = n.match(pathname) && !searchOpen
          const badge = n.icon === 'cards' && reviews > 0
          return (
            <Link
              key={n.to}
              to={n.to}
              aria-current={active ? 'page' : undefined}
              aria-label={badge ? `${n.label}, ${reviews} due for review` : undefined}
              className={item(active)}
            >
              <span className="relative">
                <NavIcon name={n.icon} />
                {badge && (
                  <span
                    aria-hidden="true"
                    className="absolute -right-3 -top-1.5 min-w-[1.125rem] rounded-full bg-brand px-1 text-center text-[10px] font-semibold leading-[1.125rem] text-ink ring-2 ring-ink"
                  >
                    {reviews > 99 ? '99+' : reviews}
                  </span>
                )}
              </span>
              <span>{n.label}</span>
            </Link>
          )
        })}
        <button type="button" onClick={onOpenSearch} aria-haspopup="dialog" className={item(searchOpen)}>
          <NavIcon name="search" />
          <span>Search</span>
        </button>
      </div>
    </nav>
  )
}
