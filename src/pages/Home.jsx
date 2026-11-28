import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { TOPICS, ALL_FLASHCARDS, getTopic } from '../content/loadContent.js'
import { topicLessonProgress, getCardStats, getStreak, isLessonRead } from '../lib/progress.js'
import { getRecentLesson } from '../lib/recent.js'
import { encouragement } from '../lib/encouragement.js'
import { RING } from '../components/nav.jsx'

// Home is a dashboard, not a brochure: it answers "what should I do right
// now?" with ONE primary action, then gets out of the way so your own topics
// are a glance below it. The explanation of how StudyForge works only shows on
// a first visit, which is the only time it helps.

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`

// The brand button sits on a card, so its focus ring needs an offset in the
// card's colour or it vanishes into the button's own blue.
const RING_ON_SURFACE = `${RING} focus-visible:ring-offset-2 focus-visible:ring-offset-surface`

function ProgressBar({ value, total, accent, className = '' }) {
  const pct = total ? Math.round((value / total) * 100) : 0
  return (
    <div className={`h-1 w-full overflow-hidden rounded-full bg-fill/10 ${className}`}>
      <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: accent }} />
    </div>
  )
}

// "Pick up where you left off": the last lesson opened on this device. If it
// has since been marked read, point at the next unread lesson in that topic
// instead; if the whole topic is done, show nothing rather than nag.
function findResume() {
  const recent = getRecentLesson()
  const topic = recent && getTopic(recent.topicId)
  if (!topic) return null
  const at = topic.lessons.findIndex((l) => l.slug === recent.slug)
  if (at === -1) return null
  let index = at
  if (isLessonRead(topic.id, topic.lessons[at].slug)) {
    const after = topic.lessons.findIndex((l, i) => i > at && !isLessonRead(topic.id, l.slug))
    const any = topic.lessons.findIndex((l) => !isLessonRead(topic.id, l.slug))
    index = after !== -1 ? after : any
  }
  if (index === -1) return null
  return { topic, lesson: topic.lessons[index], index, fresh: index === at }
}

function ResumeCard({ resume, primary = false }) {
  const { topic, lesson, index, fresh } = resume
  return (
    <Link
      to={`/topic/${topic.id}/lesson/${lesson.slug}`}
      className={`flex items-center gap-3 rounded-2xl border px-4 py-3 transition ${RING} ${
        primary
          ? 'border-brand/40 bg-brand/10 hover:bg-brand/20 sm:gap-4 sm:px-5 sm:py-4'
          : 'border-line/10 bg-fill/5 hover:border-line/20 hover:bg-fill/10'
      }`}
    >
      <span
        className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-2xl"
        style={{ background: `${topic.accent}22` }}
        aria-hidden="true"
      >
        {topic.emoji}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-xs text-brand-soft">
          {fresh ? 'Pick up where you left off' : 'Next up'} · {topic.title}
        </span>
        <span className="block truncate font-medium text-strong">
          {index + 1}. {lesson.title}
        </span>
      </span>
      <span className="text-faint" aria-hidden="true">
        →
      </span>
    </Link>
  )
}

// Which decks have reviews waiting today, most first. A review is a card you've
// already studied whose date has come: the ones that slip if you skip a day.
// Never-seen cards don't count, or every untouched topic would be "due".
function DueDecks({ due }) {
  return (
    <div className="min-w-0">
      <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Due by deck</h2>
      <ul className="flex flex-wrap gap-2">
        {due.map(({ topic, reviews }) => (
          <li key={topic.id}>
            <Link
              to={`/flashcards/${topic.id}`}
              className={`flex min-h-[44px] items-center gap-2 rounded-xl border border-line/10 bg-fill/5 px-3 py-2 text-sm transition hover:border-line/20 hover:bg-fill/10 ${RING}`}
            >
              <span aria-hidden="true">{topic.emoji}</span>
              <span className="font-medium text-strong">{topic.title}</span>
              <span className="text-brand-soft">{reviews}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

function TodayPanel({ firstRun, cards, due, resume, onPickTopic, counts }) {
  // Picked once per visit: a fresh greeting on every progress tick (each card
  // graded, every sync) would make the line flicker between phrases. The
  // stock greetings say "welcome back", which is wrong on a very first visit.
  const [greeting] = useState(() => encouragement.welcome())
  const welcome = firstRun ? 'Welcome — we’re glad you’re here.' : greeting

  // One primary action, chosen by what matters most today: reviews slip if
  // they wait, a half-read lesson is the next best thing, and with neither we
  // gently point at the topic list.
  const mode = cards.reviews > 0 ? 'review' : resume ? 'resume' : 'pick'
  const onlyDeck = due.length === 1 ? due[0].topic : null

  let heading = 'Today'
  let sub
  if (firstRun) {
    heading = 'What do you want to master today?'
  } else if (mode === 'review') {
    sub = 'A short review keeps what you’ve learned from slipping away.'
  } else if (mode === 'resume') {
    sub =
      cards.fresh < cards.total
        ? 'No reviews due — nicely done. Ready for the next lesson?'
        : 'Ready for the next lesson?'
  } else {
    sub = 'You’re all caught up. Whenever you’re ready, start something new.'
  }

  const primaryBtn = `inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 font-medium text-ink shadow-lg shadow-brand/20 transition hover:bg-brand-soft sm:w-auto ${RING_ON_SURFACE}`

  return (
    <section
      aria-labelledby="today-heading"
      className="animate-rise rounded-3xl border border-line/10 bg-gradient-to-br from-surface to-sunken p-5 sm:p-7"
    >
      <p className="text-sm text-brand-soft">{welcome}</p>
      <div className="mt-1.5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 id="today-heading" className="text-2xl font-bold text-strong sm:text-3xl">
            {heading}
          </h1>
          {firstRun ? (
            <p className="mt-2 max-w-2xl text-muted">
              Read a bite-sized lesson, then lock it in with flashcards that come back just before
              you’d forget them. No pressure — just steady progress.
            </p>
          ) : (
            <p className="mt-1 text-muted">{sub}</p>
          )}
        </div>

        {mode === 'review' && (
          <Link to={onlyDeck ? `/flashcards/${onlyDeck.id}` : '/flashcards'} className={`${primaryBtn} shrink-0`}>
            <span aria-hidden="true">🃏</span>
            Review {plural(cards.reviews, 'due card')}
            {onlyDeck && <span className="font-normal opacity-80">· {onlyDeck.title}</span>}
          </Link>
        )}
        {mode === 'pick' && (
          <button type="button" onClick={onPickTopic} className={`${primaryBtn} shrink-0`}>
            Pick a topic to begin <span aria-hidden="true">↓</span>
          </button>
        )}
      </div>

      {mode === 'resume' && (
        <div className="mt-4">
          <ResumeCard resume={resume} primary />
        </div>
      )}

      {mode === 'review' && (due.length > 1 || resume) && (
        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-line/10 pt-4 md:grid-cols-2 md:gap-6">
          {due.length > 1 && <DueDecks due={due} />}
          {resume && (
            <div className={due.length > 1 ? 'min-w-0' : 'min-w-0 md:col-span-2'}>
              {/* The card already says "pick up where you left off"; the
                  heading only earns its place beside "Due by deck" on a wide
                  screen, where it keeps the two columns level. */}
              <h2 className="mb-2 hidden text-xs font-semibold uppercase tracking-wide text-muted md:block">
                Then, keep reading
              </h2>
              <ResumeCard resume={resume} />
            </div>
          )}
        </div>
      )}

      {firstRun && (
        <p className="mt-4 text-sm text-faint">
          {counts.topics} topics · {counts.lessons} lessons · {counts.cards.toLocaleString()} flashcards
        </p>
      )}
    </section>
  )
}

const TONE = {
  brand: 'text-brand',
  success: 'text-success',
  accent: 'text-accent',
  neutral: 'text-strong',
}

function Stat({ label, value, of, tone = 'neutral' }) {
  return (
    <div className="rounded-xl border border-line/10 bg-surface px-3.5 py-2.5">
      <div className="flex items-baseline gap-1">
        <span className={`text-xl font-bold ${TONE[tone]}`}>{value}</span>
        {of != null && <span className="text-xs text-faint">/ {of.toLocaleString()}</span>}
      </div>
      <div className="text-xs text-muted">{label}</div>
    </div>
  )
}

// Four small numbers, not four tall cards. "Due" isn't one of them on purpose:
// it's already the primary button, and saying it a third time adds nothing.
function StatsRow({ lessonsRead, lessonsTotal, cards }) {
  const streak = getStreak()
  return (
    <section aria-label="Your progress" className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
      <Stat label="Lessons read" value={lessonsRead} of={lessonsTotal} />
      <Stat label="Cards studied" value={cards.total - cards.fresh} of={cards.total} />
      <Stat label="Mastered" value={cards.mastered} of={cards.total} tone="success" />
      <Stat
        label={streak > 0 ? 'Days in a row' : 'Streak starts today'}
        value={streak > 0 ? `${streak}🔥` : '—'}
        tone={streak > 0 ? 'accent' : 'neutral'}
      />
    </section>
  )
}

// One row per topic. On a phone it's a compact list row (emoji, title, lesson
// progress, due); from `sm` up the same markup becomes a small card with the
// blurb, in a grid.
function TopicRow({ topic, lessons, cards }) {
  const done = lessons.total > 0 && lessons.read === lessons.total
  const started = lessons.read > 0
  return (
    <Link
      to={`/topic/${topic.id}`}
      className={`group flex h-full items-center gap-3 px-4 py-3 transition hover:bg-fill/5 sm:items-start sm:rounded-2xl sm:border sm:border-line/10 sm:bg-surface sm:p-4 sm:hover:border-line/20 sm:hover:bg-surface/80 ${RING} focus-visible:ring-inset`}
    >
      <span
        className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-xl sm:h-11 sm:w-11 sm:text-2xl"
        style={{ background: `${topic.accent}22` }}
        aria-hidden="true"
      >
        {topic.emoji}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold text-strong group-hover:text-brand-soft sm:whitespace-normal">
          {topic.title}
        </span>
        <span className="mt-0.5 hidden text-sm text-muted sm:line-clamp-2">{topic.blurb}</span>
        <span className="mt-0.5 flex items-center gap-x-2 text-xs text-muted sm:mt-2">
          <span className={done ? 'text-success' : undefined}>
            {done ? '✓ ' : ''}
            {started ? `${lessons.read}/${lessons.total} lessons` : plural(lessons.total, 'lesson')}
          </span>
          <span aria-hidden="true" className="text-faint">
            ·
          </span>
          {/* Due is the number that decides whether to open this topic today;
              the deck size alone never changes and so never tells you anything. */}
          <span className={cards.reviews > 0 ? 'font-medium text-brand-soft' : undefined}>
            {cards.reviews > 0 ? `${cards.reviews} due` : plural(cards.total, 'card')}
          </span>
        </span>
        {started && <ProgressBar value={lessons.read} total={lessons.total} accent={topic.accent} className="mt-2" />}
      </span>
      <span className="text-faint sm:hidden" aria-hidden="true">
        →
      </span>
    </Link>
  )
}

function TopicList({ items }) {
  return (
    <ul className="divide-y divide-line/10 overflow-hidden rounded-2xl border border-line/10 bg-surface sm:grid sm:grid-cols-2 sm:gap-3 sm:divide-y-0 sm:overflow-visible sm:rounded-none sm:border-0 sm:bg-transparent lg:grid-cols-3">
      {items.map(({ topic, lessons, cards }) => (
        <li key={topic.id}>
          <TopicRow topic={topic} lessons={lessons} cards={cards} />
        </li>
      ))}
    </ul>
  )
}

const SECTION_H2 = 'text-sm font-semibold uppercase tracking-wide text-muted'

function matches(topic, terms) {
  const hay = `${topic.title} ${topic.blurb}`.toLowerCase()
  return terms.every((t) => hay.includes(t))
}

export default function Home({ onOpenSearch }) {
  const [filter, setFilter] = useState('')
  const allRef = useRef(null)

  const items = TOPICS.map((topic) => ({
    topic,
    lessons: topicLessonProgress(topic),
    cards: getCardStats(topic.flashcards),
  }))
  const totalLessons = items.reduce((n, i) => n + i.lessons.total, 0)
  const lessonsRead = items.reduce((n, i) => n + i.lessons.read, 0)
  const cards = getCardStats(ALL_FLASHCARDS)
  const resume = findResume()

  // "Your topics": anything you've touched — a lesson read or a card seen
  // (fewer fresh cards than the deck holds). Most reviews waiting first, then
  // furthest along; ties keep the usual topic order.
  const yours = items
    .filter((i) => i.lessons.read > 0 || i.cards.fresh < i.cards.total)
    .sort((a, b) => b.cards.reviews - a.cards.reviews || b.lessons.read - a.lessons.read)
  const due = yours.filter((i) => i.cards.reviews > 0).map(({ topic, cards: c }) => ({ topic, reviews: c.reviews }))
  const firstRun = lessonsRead === 0 && cards.fresh === cards.total

  const terms = useMemo(() => filter.toLowerCase().split(/\s+/).filter(Boolean), [filter])
  const shown = terms.length ? items.filter((i) => matches(i.topic, terms)) : items

  const pickTopic = () => {
    const el = allRef.current
    if (!el) return
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    el.focus({ preventScroll: true })
  }

  if (TOPICS.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line/15 p-10 text-center text-muted">
        No topics yet. Add a folder under <code className="text-accent">/content</code> to get started — see{' '}
        <code className="text-accent">content/CONTENT_GUIDE.md</code>.
      </div>
    )
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <TodayPanel
        firstRun={firstRun}
        cards={cards}
        due={due}
        resume={resume}
        onPickTopic={pickTopic}
        counts={{ topics: TOPICS.length, lessons: totalLessons, cards: ALL_FLASHCARDS.length }}
      />

      {!firstRun && <StatsRow lessonsRead={lessonsRead} lessonsTotal={totalLessons} cards={cards} />}

      {yours.length > 0 && (
        <section aria-labelledby="yours-heading">
          <h2 id="yours-heading" className={`mb-3 ${SECTION_H2}`}>
            Your topics
          </h2>
          <TopicList items={yours} />
        </section>
      )}

      <section aria-labelledby="all-heading">
        <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2
            id="all-heading"
            ref={allRef}
            tabIndex={-1}
            className={`scroll-mt-20 rounded ${SECTION_H2} ${RING}`}
          >
            All topics <span className="font-normal normal-case tracking-normal text-faint">· {TOPICS.length}</span>
          </h2>
          <div className="relative sm:w-72">
            <span className="pointer-events-none absolute inset-y-0 left-3 grid place-items-center text-faint" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="h-4 w-4">
                <circle cx="11" cy="11" r="6.5" />
                <path d="m20 20-4.2-4.2" />
              </svg>
            </span>
            <input
              type="search"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              onKeyDown={(e) => e.key === 'Escape' && setFilter('')}
              placeholder="Filter topics"
              aria-label="Filter topics"
              className="h-11 w-full rounded-xl border border-line/10 bg-surface pl-9 pr-3 text-sm text-strong placeholder:text-faint outline-none transition focus:border-brand focus-visible:ring-2 focus-visible:ring-brand/40 sm:h-10"
            />
          </div>
        </div>

        {shown.length > 0 ? (
          <TopicList items={shown} />
        ) : (
          <div className="rounded-2xl border border-dashed border-line/15 px-6 py-8 text-center">
            <p className="text-strong">No topic matches “{filter.trim()}” yet.</p>
            <p className="mt-1 text-sm text-muted">
              Try a shorter word — or look inside every lesson and card instead.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={onOpenSearch}
                className={`min-h-[44px] rounded-xl border border-line/10 bg-fill/5 px-4 py-2 text-sm font-medium text-body transition hover:bg-fill/10 ${RING}`}
              >
                🔎 Search everything
              </button>
              <button
                type="button"
                onClick={() => setFilter('')}
                className={`min-h-[44px] rounded-xl px-4 py-2 text-sm text-muted transition hover:text-body ${RING}`}
              >
                Clear filter
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
