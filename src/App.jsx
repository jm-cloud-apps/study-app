import { useCallback, useEffect, useReducer, useState } from 'react'
import { Routes, Route, Link, useLocation } from 'react-router-dom'
import Home from './pages/Home.jsx'
import TopicPage from './pages/TopicPage.jsx'
import LessonPage from './pages/LessonPage.jsx'
import FlashcardsPage from './pages/FlashcardsPage.jsx'
import InterviewPage from './pages/InterviewPage.jsx'
import ReviewPage from './pages/ReviewPage.jsx'
import GlossaryPage from './pages/GlossaryPage.jsx'
import ReferencePage from './pages/ReferencePage.jsx'
import SearchPalette from './components/SearchPalette.jsx'
import ThemeToggle from './components/ThemeToggle.jsx'
import BottomNav from './components/BottomNav.jsx'
import { NAV, NavIcon, RING } from './components/nav.jsx'
import { getStreak, hydrate, resetAllProgress, subscribeProgress } from './lib/progress.js'
import { lockApp } from './auth/PasswordGate.jsx'

function Header({ onOpenSearch }) {
  const streak = getStreak()
  const { pathname } = useLocation()
  return (
    <header className="sticky top-0 z-20 print:hidden border-b border-line/10 bg-ink/80 backdrop-blur">
      {/* One row at every width: on a phone that's logo, search, streak and the
          theme button (the nav links live in the bottom tab bar there). It used
          to wrap to two rows and push the theme control off the right edge. */}
      <div className="mx-auto flex h-14 max-w-5xl items-center gap-2 px-4 sm:h-auto sm:gap-3 sm:py-3 md:gap-4">
        <Link to="/" className={`group flex min-w-0 items-center gap-2.5 rounded-xl ${RING}`}>
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand to-brand-deep text-lg shadow-lg shadow-brand/20">
            🎓
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block truncate font-bold text-strong transition group-hover:text-brand-soft">
              StudyForge
            </span>
            <span className="hidden text-[11px] text-muted md:block">Learn anything, one card at a time</span>
          </span>
        </Link>

        <nav aria-label="Main" className="ml-auto hidden items-center gap-1 text-sm sm:flex">
          {NAV.map((item) => {
            const active = item.match(pathname)
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={`rounded-lg px-2.5 py-1.5 transition hover:bg-fill/5 md:px-3 ${RING} ${
                  active ? 'bg-fill/5 font-medium text-strong' : 'text-muted'
                }`}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:ml-0">
          <button
            type="button"
            onClick={onOpenSearch}
            title="Search everything (⌘K)"
            aria-label="Search"
            aria-haspopup="dialog"
            className={`grid h-10 w-10 place-items-center rounded-xl border border-line/10 bg-fill/5 text-muted transition hover:bg-fill/10 hover:text-body sm:flex sm:h-auto sm:w-auto sm:gap-2 sm:rounded-lg sm:px-2.5 sm:py-1.5 ${RING}`}
          >
            <NavIcon name="search" className="h-5 w-5 sm:h-4 sm:w-4" />
            <kbd className="hidden font-mono text-[10px] md:inline">⌘K</kbd>
          </button>

          {streak > 0 && (
            <span
              title={`${streak}-day study streak`}
              aria-label={`${streak}-day study streak`}
              className="flex shrink-0 items-center gap-0.5 whitespace-nowrap rounded-full bg-accent/15 px-2.5 py-1 text-xs font-semibold text-accent"
            >
              <span aria-hidden="true">🔥</span>
              <span aria-hidden="true">{streak}</span>
            </span>
          )}

          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}

export default function App() {
  // Re-render the whole tree whenever progress changes (incl. async hydrate),
  // since pages read the synchronous progress cache during render.
  const [, forceRender] = useReducer((n) => n + 1, 0)
  const [searchOpen, setSearchOpen] = useState(false)

  useEffect(() => {
    const unsub = subscribeProgress(forceRender)
    hydrate() // pull durable state from the SQLite-backed API on startup
    return unsub
  }, [])

  // ⌘K / Ctrl-K anywhere, and "/" when you aren't already typing into a field.
  useEffect(() => {
    const onKey = (e) => {
      const typing = /^(input|textarea|select)$/i.test(e.target?.tagName || '')
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen(true)
      } else if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const closeSearch = useCallback(() => setSearchOpen(false), [])
  const openSearch = useCallback(() => setSearchOpen(true), [])

  return (
    // On a phone the bottom tab bar is fixed over the end of the page, so the
    // page ends that much later: the footer (reset, lock) stays reachable.
    <div className="min-h-full pb-[calc(4rem+env(safe-area-inset-bottom))] sm:pb-0 print:pb-0">
      <Header onOpenSearch={openSearch} />
      <main className="mx-auto max-w-5xl px-4 py-5 sm:py-8">
        <Routes>
          <Route path="/" element={<Home onOpenSearch={openSearch} />} />
          <Route path="/topic/:topicId" element={<TopicPage />} />
          <Route path="/topic/:topicId/lesson/:slug" element={<LessonPage />} />
          <Route path="/review/:topicId" element={<ReviewPage />} />
          <Route path="/glossary/:topicId" element={<GlossaryPage onOpenSearch={openSearch} />} />
          <Route path="/reference/:topicId/:slug" element={<ReferencePage />} />
          <Route path="/flashcards" element={<FlashcardsPage />} />
          <Route path="/flashcards/:topicId" element={<FlashcardsPage />} />
          <Route path="/interview" element={<InterviewPage />} />
          <Route path="/interview/:topicId" element={<InterviewPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <BottomNav onOpenSearch={openSearch} searchOpen={searchOpen} />
      <SearchPalette open={searchOpen} onClose={closeSearch} />
    </div>
  )
}

function Footer() {
  // Two-step, because wiping a study history is not undoable and a stray click
  // shouldn't be able to do it. Until now there was no way to reset at all.
  const [confirming, setConfirming] = useState(false)

  useEffect(() => {
    if (!confirming) return
    const t = setTimeout(() => setConfirming(false), 6000)
    return () => clearTimeout(t)
  }, [confirming])

  const link = `rounded px-1 py-1 transition hover:text-body ${RING}`

  return (
    <footer className="mx-auto max-w-5xl px-4 py-8 print:hidden text-center text-xs text-faint sm:py-10">
      <p>StudyForge · your progress stays private in this browser</p>
      <p className="mt-1 flex flex-wrap items-center justify-center gap-x-1">
        <Link to="/" className={link}>
          home
        </Link>
        <span aria-hidden="true">·</span>
        <button type="button" onClick={lockApp} className={link}>
          lock
        </button>
        <span aria-hidden="true">·</span>
        {confirming ? (
          <span className="text-danger" role="alert">
            Erase every lesson, card and streak?{' '}
            <button
              type="button"
              onClick={() => {
                resetAllProgress()
                setConfirming(false)
              }}
              className={`rounded px-1 py-1 font-semibold underline ${RING}`}
            >
              yes, reset
            </button>{' '}
            <button type="button" onClick={() => setConfirming(false)} className={`rounded px-1 py-1 underline ${RING}`}>
              cancel
            </button>
          </span>
        ) : (
          <button type="button" onClick={() => setConfirming(true)} className={link}>
            reset progress
          </button>
        )}
      </p>
    </footer>
  )
}

function NotFound() {
  return (
    <div className="rounded-2xl border border-line/10 bg-surface p-10 text-center">
      <p className="text-2xl">🧭</p>
      <h1 className="mt-2 text-xl font-semibold text-strong">This page wandered off</h1>
      <p className="mt-1 text-muted">No problem — let's get you back on track.</p>
      <Link
        to="/"
        className={`mt-5 inline-block rounded-lg bg-brand px-4 py-2 font-medium text-ink hover:bg-brand-soft ${RING} focus-visible:ring-offset-2 focus-visible:ring-offset-surface`}
      >
        Back to topics
      </Link>
    </div>
  )
}
