import { useMemo, useState, useCallback, useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getTopic, ALL_FLASHCARDS } from '../content/loadContent.js'
import { orderForSession, trickyForSession, gradeCard, getCardStats, TRICKY_MISSES } from '../lib/progress.js'
import { encouragement } from '../lib/encouragement.js'
import CardText from '../components/CardText.jsx'
import { topTags, filterByTags } from '../lib/tags.js'
import { useLessonRange, filterByLesson, whereYouAre } from '../lib/lessonRange.js'
import { useSwipe } from '../lib/useSwipe.js'
import { useStuckToBottom } from '../lib/useStuck.js'

// Grading keys sit under the resting fingers, in the same left-to-right order
// as the buttons, so the shortcut and the UI teach each other.
const GRADE_KEYS = { 1: 'again', 2: 'good', 3: 'easy' }

// Session sizes. `null` means "however many there are".
const SIZES = [10, 25, 50, null]
const DEFAULT_LIMIT = 25

export default function FlashcardsPage() {
  const { topicId } = useParams()
  const topic = topicId ? getTopic(topicId) : null
  const deck = topicId ? topic?.flashcards || [] : ALL_FLASHCARDS
  const title = topic ? topic.title : 'Everything'

  // Session config chosen on the setup screen.
  const [session, setSession] = useState(null) // { cards, mode, index, results, flipped, hint }
  // "Study all" across every topic is 900-odd cards — a number nobody finishes,
  // and an unfinishable session is one you don't start. A cap turns it into
  // something you can actually sit down and complete.
  const [limit, setLimit] = useState(DEFAULT_LIMIT)
  // "Lessons 1–N" comes first: for a deck whose cards all carry `lesson`, it
  // narrows the deck to what you've reached before Focus, the counts, the
  // tricky cards or the session see it. Remembered per topic on this device.
  const range = useLessonRange(topic, deck)
  const rangeDeck = useMemo(
    () => (range.narrowed ? filterByLesson(deck, range.upTo) : deck),
    [deck, range.narrowed, range.upTo],
  )
  // Focus tags narrow the deck to one slice of a topic (e.g. only the CKS
  // cards). Empty means the whole deck. Reset when you move to another topic,
  // whose tags are different words.
  const [focus, setFocus] = useState([])
  useEffect(() => setFocus([]), [topicId])
  const tags = useMemo(() => topTags(rangeDeck), [rangeDeck])
  // A chip the lesson range has taken away can't stay selected out of sight.
  const liveFocus = useMemo(() => focus.filter((t) => tags.some((x) => x.tag === t)), [focus, tags])
  const activeDeck = useMemo(() => filterByTags(rangeDeck, liveFocus), [rangeDeck, liveFocus])
  const gradeRef = useRef(() => {})

  // `mode` is 'due', 'any' or 'tricky'. A tricky session deals only the cards
  // you keep missing (see TRICKY_MISSES in progress.js), hardest first, within
  // the Focus slice and the session cap like any other.
  const startSession = useCallback(
    (mode) => {
      const ordered =
        mode === 'tricky'
          ? trickyForSession(activeDeck)
          : orderForSession(activeDeck, { onlyDue: mode === 'due', shuffle: true })
      const cards = limit ? ordered.slice(0, limit) : ordered
      if (cards.length === 0) {
        // "Study again" after a tricky session that cleared the list: back to
        // the setup screen rather than a button that does nothing.
        setSession(null)
        return
      }
      setSession({
        cards,
        mode,
        index: 0,
        flipped: false,
        hint: false,
        results: { again: 0, good: 0, easy: 0 },
        lastMsg: '',
      })
    },
    [activeDeck, limit],
  )

  // Free navigation between cards (does not grade — just moves the cursor).
  const goNext = useCallback(() => {
    setSession((s) =>
      s && s.index < s.cards.length ? { ...s, index: s.index + 1, flipped: false, hint: false, lastMsg: '' } : s,
    )
  }, [])
  const goPrev = useCallback(() => {
    setSession((s) =>
      s && s.index > 0 ? { ...s, index: s.index - 1, flipped: false, hint: false, lastMsg: '' } : s,
    )
  }, [])
  const toggleFlip = useCallback(() => {
    setSession((s) => (s ? { ...s, flipped: !s.flipped } : s))
  }, [])
  // The hint waits behind a button: shown up front, it answers half the
  // question before you've had a go at recalling it yourself.
  const showHint = useCallback(() => {
    setSession((s) => (s ? { ...s, hint: true } : s))
  }, [])

  // On a phone the arrows give way to a swipe — left for the next card, right
  // to go back — so the card can have the full width of the screen.
  const swipe = useSwipe({ onSwipeLeft: goNext, onSwipeRight: goPrev })
  const [barRef, barStuck] = useStuckToBottom()

  // While a session runs, the page asks the app shell for the whole screen:
  // the phone bottom nav hides while body[data-focus] is present. The cleanup
  // takes it off again on the summary, on exit and on unmount alike.
  const inSession = Boolean(session && session.index < session.cards.length)
  useEffect(() => {
    if (!inSession) return undefined
    document.body.dataset.focus = 'session'
    return () => {
      delete document.body.dataset.focus
    }
  }, [inSession])

  // Keyboard shortcuts during an active session: ← previous, → next, Space/Enter
  // flip, H for the hint, and 1/2/3 to grade once the answer is showing.
  // Grading was the one action that still required the mouse, and it's the
  // only one that changes when a card comes back.
  useEffect(() => {
    const onKey = (e) => {
      if (!session || session.index >= session.cards.length) return
      if (/^(input|textarea|select)$/i.test(e.target?.tagName || '')) return
      if (e.metaKey || e.ctrlKey || e.altKey) return

      if (e.key === 'ArrowRight') {
        e.preventDefault()
        goNext()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        goPrev()
      } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        toggleFlip()
      } else if (session.flipped && GRADE_KEYS[e.key]) {
        e.preventDefault()
        gradeRef.current(GRADE_KEYS[e.key])
      } else if (!session.flipped && (e.key === 'h' || e.key === 'H') && session.cards[session.index]?.hint) {
        e.preventDefault()
        showHint()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [session, goNext, goPrev, toggleFlip, showHint])

  if (deck.length === 0) {
    return (
      <Empty>
        No flashcards here yet.{' '}
        <Link to="/" className="text-brand-soft underline">
          Browse topics
        </Link>
      </Empty>
    )
  }

  if (!session) {
    return (
      <SetupScreen
        title={title}
        deck={deck}
        activeDeck={activeDeck}
        tags={tags}
        focus={liveFocus}
        onFocusChange={setFocus}
        range={range}
        lessons={topic?.lessons || []}
        topicId={topicId}
        onStart={startSession}
        limit={limit}
        onLimitChange={setLimit}
      />
    )
  }

  if (session.index >= session.cards.length) {
    const slice = [
      ...(range.narrowed ? [rangeLabel(range.upTo)] : []),
      ...liveFocus,
      ...(session.mode === 'tricky' ? ['tricky cards'] : []),
    ]
    return (
      <SummaryScreen
        title={slice.length ? `${title} (${slice.join(', ')})` : title}
        session={session}
        onRestart={() => startSession(session.mode === 'tricky' ? 'tricky' : 'any')}
        topicId={topicId}
      />
    )
  }

  const card = session.cards[session.index]

  const handleGrade = (grade) => {
    gradeCard(card.id, grade)
    setSession((s) => ({
      ...s,
      index: s.index + 1,
      flipped: false,
      hint: false,
      results: { ...s.results, [grade]: s.results[grade] + 1 },
      lastMsg: encouragement.afterGrade(grade),
    }))
  }
  // The key handler is registered above the early returns (hooks can't be
  // conditional), so it reaches the grader through a ref rather than closing
  // over a value that doesn't exist yet.
  gradeRef.current = handleGrade

  const progress = Math.round((session.index / session.cards.length) * 100)
  const hintAvailable = Boolean(card.hint) && !session.hint && !session.flipped

  return (
    <div className="mx-auto max-w-2xl space-y-4 sm:space-y-5">
      <div className="flex items-center justify-between text-sm text-muted">
        <Link to={topicId ? `/topic/${topicId}` : '/'} className="-my-2 py-2 hover:text-body">
          ← Exit session
        </Link>
        <span>
          Card {session.index + 1} of {session.cards.length}
        </span>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-fill/10">
        <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${progress}%` }} />
      </div>

      {session.lastMsg && <p className="text-center text-sm text-brand-soft">{session.lastMsg}</p>}

      <div className="flex items-center gap-3">
        <NavArrow dir="prev" onClick={goPrev} disabled={session.index === 0} title="Previous card (←)" />
        <div
          className="min-w-0 flex-1 touch-pan-y touch-pinch-zoom"
          {...swipe.handlers}
          style={
            swipe.dragging
              ? {
                  transform: `translateX(${swipe.offset * 0.6}px)`,
                  opacity: Math.max(0.5, 1 - Math.abs(swipe.offset) / 400),
                }
              : { transition: 'transform 0.2s ease-out, opacity 0.2s ease-out' }
          }
        >
          <Flashcard
            key={card.id}
            card={card}
            flipped={session.flipped}
            showHint={session.hint}
            onFlip={() => {
              if (swipe.consumeSwipe()) return
              toggleFlip()
            }}
          />
        </div>
        <NavArrow dir="next" onClick={goNext} title="Next card (→)" />
      </div>

      {/* The buttons sit right under the card. On a phone they also stay pinned
          to the bottom edge when a long answer pushes them down, so they're
          always where a thumb already is. */}
      <div
        ref={barRef}
        className={`sticky -bottom-px z-10 -mx-4 border-t px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 transition-colors sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none ${
          barStuck ? 'border-line/10 bg-ink/95 backdrop-blur' : 'border-transparent'
        }`}
      >
        {session.flipped ? (
          <div>
            <p className="mb-2 text-center text-sm text-muted">
              How well did you know it?
              <span className="hidden sm:inline"> Be honest — it tunes when this card returns.</span>
            </p>
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              <GradeButton onClick={() => handleGrade('again')} shortcut="1" className="bg-danger/15 text-danger hover:bg-danger/25">
                Again
                <span className="block text-[11px] font-normal opacity-70">show soon</span>
              </GradeButton>
              <GradeButton onClick={() => handleGrade('good')} shortcut="2" className="bg-brand/15 text-brand-soft hover:bg-brand/25">
                Good
                <span className="block text-[11px] font-normal opacity-70">got it</span>
              </GradeButton>
              <GradeButton onClick={() => handleGrade('easy')} shortcut="3" className="bg-success/15 text-success hover:bg-success/25">
                Easy
                <span className="block text-[11px] font-normal opacity-70">too simple</span>
              </GradeButton>
            </div>
          </div>
        ) : (
          <div className="flex gap-2 sm:gap-3">
            {hintAvailable && (
              <button
                onClick={showHint}
                title="Show hint (H)"
                className="shrink-0 rounded-xl border border-line/10 bg-fill/5 px-4 py-3.5 text-sm font-medium text-muted transition hover:bg-fill/10 hover:text-body sm:py-3"
              >
                💡 Show hint
              </button>
            )}
            <button
              onClick={() => setSession((s) => ({ ...s, flipped: true }))}
              className="flex-1 rounded-xl bg-fill/5 py-3.5 font-medium text-body transition hover:bg-fill/10 sm:py-3"
            >
              Reveal answer
            </button>
          </div>
        )}
      </div>

      <p className="hidden text-center text-xs text-faint sm:block">
        <Kbd>←</Kbd> <Kbd>→</Kbd> to move · <Kbd>Space</Kbd> to flip
        {hintAvailable && (
          <>
            {' '}
            · <Kbd>H</Kbd> for the hint
          </>
        )}
        {session.flipped && (
          <>
            {' '}
            · <Kbd>1</Kbd> <Kbd>2</Kbd> <Kbd>3</Kbd> to grade
          </>
        )}
      </p>
      <p className="text-center text-xs text-faint sm:hidden">Tap the card to flip it · swipe to move between cards</p>
    </div>
  )
}

function Flashcard({ card, flipped, showHint, onFlip }) {
  // A long answer reads better ranged left than as a centred block of prose.
  const longAnswer = (card.a || '').length > 140
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={flipped ? 'Answer. Activate to show the question.' : 'Question. Activate to reveal the answer.'}
      onKeyDown={(e) => {
        // Space/Enter are handled globally, but a focusable control has to
        // respond to them itself or keyboard users get a dead element.
        if (e.key === ' ' || e.key === 'Enter') e.preventDefault()
      }}
      className="card-3d w-full cursor-pointer select-none rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-brand"
      onClick={onFlip}
    >
      {/* Both faces share one grid cell (see .card-inner in index.css), so the
          card grows to fit a long answer instead of scrolling inside a fixed
          box. On a phone only the visible face is laid out. */}
      <div className={`card-inner w-full ${flipped ? 'is-flipped' : ''}`}>
        {/* Front — question */}
        <div
          aria-hidden={flipped}
          className="card-face card-front flex min-h-[15rem] flex-col rounded-2xl border border-line/10 bg-surface p-5 sm:min-h-[18rem] sm:p-6"
        >
          <span className="text-xs font-semibold uppercase tracking-wide text-faint">Question</span>
          <div className="flex flex-1 flex-col items-center justify-center gap-4 py-4 text-center">
            <p className="text-lg font-medium text-strong">
              <CardText text={card.q} />
            </p>
            {card.hint && showHint && (
              <p className="animate-rise rounded-xl bg-accent/10 px-3 py-2 text-sm text-body">
                💡 <CardText text={card.hint} />
              </p>
            )}
          </div>
          <p className="hidden text-center text-xs text-faint sm:block">tap to flip</p>
        </div>
        {/* Back — answer */}
        <div
          aria-hidden={!flipped}
          className="card-face card-back flex min-h-[15rem] flex-col rounded-2xl border border-brand/30 bg-gradient-to-br from-surface to-sunken p-5 sm:min-h-[18rem] sm:p-6"
        >
          <span className="text-xs font-semibold uppercase tracking-wide text-brand-soft">Answer</span>
          <div
            className={`flex flex-1 items-center py-4 ${longAnswer ? 'justify-start text-left' : 'justify-center text-center'}`}
          >
            <p className="whitespace-pre-line text-base leading-relaxed text-strong">
              <CardText text={card.a} />
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

// Hidden on phones, where a swipe does the same job without costing the card
// a quarter of the screen's width.
function NavArrow({ dir, onClick, disabled, title }) {
  const isPrev = dir === 'prev'
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-label={isPrev ? 'Previous card' : 'Next card'}
      className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line/10 bg-fill/5 text-xl text-body transition hover:bg-fill/10 hover:text-strong disabled:cursor-not-allowed disabled:opacity-25 disabled:hover:bg-fill/5 sm:flex"
    >
      {isPrev ? '‹' : '›'}
    </button>
  )
}

function Kbd({ children }) {
  return (
    <kbd className="rounded border border-line/15 bg-fill/5 px-1.5 py-0.5 font-mono text-[10px] text-muted">
      {children}
    </kbd>
  )
}

function GradeButton({ children, className, onClick, shortcut }) {
  return (
    <button
      onClick={onClick}
      title={shortcut ? `Press ${shortcut}` : undefined}
      className={`relative min-h-[3.75rem] rounded-xl py-3 text-center text-base font-semibold transition ${className}`}
    >
      {shortcut && (
        <span aria-hidden="true" className="absolute left-2 top-1.5 hidden font-mono text-[10px] opacity-50 sm:block">
          {shortcut}
        </span>
      )}
      {children}
    </button>
  )
}

function SizePicker({ value, onChange, max }) {
  return (
    <div>
      <div className="text-xs font-semibold uppercase tracking-wide text-muted">Session length</div>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        {SIZES.map((size) => {
          // Don't offer a cap bigger than the deck — "50" beside a 22-card
          // topic promises cards that aren't there.
          if (size !== null && size >= max) return null
          // A cap at or above the deck (e.g. 50 after Focus narrowed it to 36)
          // deals the whole deck, so "All" is what's really selected.
          const active = value === size || (size === null && value !== null && value >= max)
          return (
            <button
              key={String(size)}
              onClick={() => onChange(size)}
              aria-pressed={active}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                active
                  ? 'bg-brand text-ink'
                  : 'border border-line/10 bg-fill/5 text-body hover:bg-fill/10'
              }`}
            >
              {size === null ? `All (${max})` : size}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function FocusPicker({ tags, focus, onChange }) {
  if (tags.length === 0) return null
  const toggle = (tag) =>
    onChange(focus.includes(tag) ? focus.filter((t) => t !== tag) : [...focus, tag])
  const chip = (active) =>
    `rounded-full px-3 py-1 text-sm font-medium transition ${
      active ? 'bg-brand text-ink' : 'border border-line/10 bg-fill/5 text-body hover:bg-fill/10'
    }`
  return (
    <div>
      <div className="text-xs font-semibold uppercase tracking-wide text-muted">Focus</div>
      <p className="mt-1 text-xs text-faint">Study one slice of the deck, or pick several. Leave it on All for everything.</p>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        <button onClick={() => onChange([])} aria-pressed={focus.length === 0} className={chip(focus.length === 0)}>
          All
        </button>
        {tags.map(({ tag, count }) => {
          const active = focus.includes(tag)
          return (
            <button key={tag} onClick={() => toggle(tag)} aria-pressed={active} className={chip(active)}>
              {tag} <span className="opacity-60">{count}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

// "lessons 1–5" / "lesson 1": how a narrowed range reads in a sentence.
function rangeLabel(upTo) {
  return upTo === 1 ? 'lesson 1' : `lessons 1–${upTo}`
}

// A native <select> (the phone's own picker, every lesson title in full) laid
// invisibly over a box that can wrap a long title, which a closed select would
// clip. The select keeps the focus, the label and the keyboard.
function LessonRangePicker({ lessons, deck, upTo, onChange, here }) {
  const max = lessons.length
  // Cards in lessons 1..n, so a range with no cards in it can't be picked.
  const upToCount = useMemo(() => {
    const per = new Array(max + 1).fill(0)
    for (const c of deck) per[c.lesson] += 1
    let run = 0
    return per.map((n) => (run += n))
  }, [deck, max])
  const all = upTo >= max
  return (
    <div>
      <label htmlFor="lesson-range" className="text-xs font-semibold uppercase tracking-wide text-muted">
        Lessons
      </label>
      <p className="mt-1 text-xs text-faint">Review everything up to the lesson you're on. Leave it on all lessons for the whole deck.</p>
      <div className="relative mt-2 rounded-xl border border-line/10 bg-surface text-left transition hover:bg-fill/5 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/40">
        <div aria-hidden="true" className="flex items-center gap-3 px-4 py-2.5">
          <div className="min-w-0 flex-1">
            <div className="font-medium text-strong">{all ? `All lessons (1–${max})` : upTo === 1 ? 'Lesson 1 only' : `Lessons 1–${upTo}`}</div>
            <div className="text-sm text-muted">
              {all ? `All ${deck.length} cards` : `Up to “${lessons[upTo - 1].title}” · ${upToCount[upTo]} cards`}
            </div>
          </div>
          <span className="shrink-0 text-xs text-faint">▼</span>
        </div>
        <select
          id="lesson-range"
          value={Math.min(upTo, max)}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-0 h-full w-full cursor-pointer appearance-none rounded-xl bg-surface text-base text-body opacity-0"
        >
          {lessons.map((l, i) => {
            const n = i + 1
            const label = n === max ? `All lessons (1–${max})` : `${n === 1 ? 'Lesson 1' : `Lessons 1–${n}`} · ${l.title}`
            return (
              <option key={l.slug} value={n} disabled={upToCount[n] === 0}>
                {label}
              </option>
            )
          })}
        </select>
      </div>
      {here && here !== upTo && (
        <button
          onClick={() => onChange(here)}
          className="mt-2 rounded-full border border-line/10 bg-fill/5 px-3 py-1.5 text-sm font-medium text-body transition hover:bg-fill/10"
        >
          Up to lesson {here} (where you are)
        </button>
      )}
    </div>
  )
}

// "Lessons 1–5 · 25 cards · all tags": the Options disclosure's closed state
// still says what you're about to get, so you only open it to change
// something. A narrowed range leads, because it's remembered between visits
// and explains a Total that's smaller than the deck.
function optionsSummary({ limit, total, focus, hasTags, range }) {
  const parts = []
  if (range.narrowed) parts.push(rangeLabel(range.upTo))
  parts.push(limit && limit < total ? `${limit} cards` : `all ${total} card${total === 1 ? '' : 's'}`)
  if (hasTags) parts.push(focus.length ? focus.join(', ') : 'all tags')
  const text = parts.join(' · ')
  return text[0].toUpperCase() + text.slice(1)
}

function SetupScreen({ title, deck, activeDeck, tags, focus, onFocusChange, range, lessons, topicId, onStart, limit, onLimitChange }) {
  const stats = useMemo(() => getCardStats(activeDeck), [activeDeck])
  const hasDue = stats.due > 0
  // Read once per visit: it's where Home's "Pick up where you left off" points.
  const here = useMemo(() => (range.available ? whereYouAre({ id: topicId, lessons }) : null), [range.available, topicId, lessons])
  return (
    <div className="mx-auto max-w-xl space-y-6">
      <Link to={topicId ? `/topic/${topicId}` : '/'} className="text-sm text-muted hover:text-body">
        ← Back
      </Link>
      <div className="animate-rise rounded-3xl border border-line/10 bg-surface p-5 text-center sm:p-8">
        <div className="text-4xl sm:text-5xl">🃏</div>
        <h1 className="mt-3 text-2xl font-bold text-strong">Flashcards · {title}</h1>
        <p className="mt-2 text-muted">
          Cards are shuffled fresh each session and the ones you find hard come back sooner. Take it at
          your own pace — there's no wrong speed.
        </p>
        <div className="mt-6 grid grid-cols-4 gap-2 text-center sm:gap-3">
          <Stat label="Total" value={stats.total} />
          <Stat label="Due now" value={stats.reviews} tone="brand" />
          <Stat label="New" value={stats.fresh} />
          <Stat label="Mastered" value={stats.mastered} tone="success" />
        </div>

        {/* One obvious way to start. When nothing is due, studying any card is
            the thing to do, so it takes the primary slot instead of sitting
            next to a disabled button. */}
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:gap-3">
          <button
            onClick={() => onStart(hasDue ? 'due' : 'any')}
            className="flex-1 rounded-xl bg-brand px-5 py-3 text-base font-semibold text-ink shadow-lg shadow-brand/20 transition hover:bg-brand-soft"
          >
            {hasDue
              ? `${stats.reviews > 0 ? 'Review due' : 'Learn new'} (${capped(stats.due, limit)})`
              : `Study any (${capped(stats.total, limit)})`}
          </button>
          {hasDue && (
            <button
              onClick={() => onStart('any')}
              className="rounded-xl bg-fill/5 px-5 py-3 font-medium text-body transition hover:bg-fill/10"
            >
              Study any ({capped(stats.total, limit)})
            </button>
          )}
        </div>
        {stats.reviews > 0 && stats.fresh > 0 && (
          <p className="mt-3 text-xs text-faint">Due cards come first, then new ones fill the session.</p>
        )}
        {!hasDue && (
          <p className="mt-4 text-sm text-success">
            🎉 Nothing due right now — you're all caught up. Reviewing all is still great practice.
          </p>
        )}

        {stats.tricky > 0 && <TrickyPanel count={stats.tricky} limit={limit} onStart={() => onStart('tricky')} />}

        <details className="group mt-6 rounded-2xl border border-line/10 bg-fill/5 text-left">
          <summary className="flex cursor-pointer list-none items-center gap-3 rounded-2xl px-4 py-3 hover:bg-fill/5 [&::-webkit-details-marker]:hidden">
            <span className="text-sm font-medium text-body">Options</span>
            <span className="ml-auto min-w-0 truncate text-sm text-muted">
              {optionsSummary({ limit, total: stats.total, focus, hasTags: tags.length > 0, range })}
            </span>
            <span aria-hidden="true" className="shrink-0 text-xs text-faint transition group-open:rotate-180">
              ▼
            </span>
          </summary>
          <div className="space-y-6 border-t border-line/10 px-4 pb-5 pt-4 text-center">
            {range.available && (
              <LessonRangePicker lessons={lessons} deck={deck} upTo={range.upTo} onChange={range.choose} here={here} />
            )}
            <FocusPicker tags={tags} focus={focus} onChange={onFocusChange} />
            <SizePicker value={limit} onChange={onLimitChange} max={stats.total} />
          </div>
        </details>
      </div>
    </div>
  )
}

// Only shown when there's something to study: no tricky cards means no panel,
// not an empty one with a disabled button.
function TrickyPanel({ count, limit, onStart }) {
  return (
    <section
      aria-labelledby="tricky-heading"
      className="mt-6 flex flex-col gap-3 rounded-2xl border border-line/10 bg-fill/5 p-4 text-left sm:flex-row sm:items-center sm:gap-4"
    >
      <div className="min-w-0 flex-1">
        <h2 id="tricky-heading" className="font-semibold text-strong">
          {count} tricky card{count === 1 ? '' : 's'}
        </h2>
        <p className="mt-0.5 text-sm text-muted">
          Cards you've missed {TRICKY_MISSES} or more times in all and haven't mastered yet, hardest first.
        </p>
      </div>
      <button
        onClick={onStart}
        className="shrink-0 rounded-xl bg-accent/15 px-5 py-3 font-semibold text-accent transition hover:bg-accent/20"
      >
        Study tricky cards ({capped(count, limit)})
      </button>
    </section>
  )
}

function SummaryScreen({ title, session, onRestart, topicId }) {
  const { again, good, easy } = session.results
  const total = again + good + easy
  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="animate-rise rounded-3xl border border-line/10 bg-surface p-5 text-center sm:p-8">
        <div className="text-5xl">✨</div>
        <h1 className="mt-3 text-2xl font-bold text-strong">Session complete</h1>
        <p className="mt-2 text-body">{encouragement.sessionDone()}</p>
        <p className="mt-1 text-sm text-faint">
          You reviewed {total} card{total === 1 ? '' : 's'} from {title}.
        </p>
        <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
          <Stat label="Again" value={again} tone="danger" />
          <Stat label="Good" value={good} tone="brand" />
          <Stat label="Easy" value={easy} tone="success" />
        </div>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            onClick={onRestart}
            className="rounded-xl bg-brand px-5 py-3 font-medium text-ink hover:bg-brand-soft sm:py-2.5"
          >
            Study again
          </button>
          <Link
            to={topicId ? `/topic/${topicId}` : '/'}
            className="rounded-xl bg-fill/5 px-5 py-3 font-medium text-body hover:bg-fill/10 sm:py-2.5"
          >
            Done for now
          </Link>
        </div>
      </div>
    </div>
  )
}

// Tones are classes, not hex, so the number follows the theme like everything
// else — an inline colour is the one thing a CSS-variable palette can't reach.
const STAT_TONE = {
  brand: 'text-brand',
  success: 'text-success',
  danger: 'text-danger',
  neutral: 'text-strong',
}

function Stat({ label, value, tone = 'neutral' }) {
  return (
    <div className="min-w-0 rounded-xl bg-fill/5 px-1 py-2.5 sm:p-3">
      <div className={`text-2xl font-bold ${STAT_TONE[tone] || STAT_TONE.neutral}`}>{value}</div>
      {/* One line, always: "Due now" broke in two on a phone. */}
      <div className="whitespace-nowrap text-[11px] text-muted sm:text-xs">{label}</div>
    </div>
  )
}

// What a button will actually deal you, once the session cap is applied.
function capped(n, limit) {
  return limit ? Math.min(n, limit) : n
}

function Empty({ children }) {
  return (
    <div className="rounded-2xl border border-dashed border-line/15 p-10 text-center text-muted">{children}</div>
  )
}
