import { useLayoutEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getGlossary, getTopic } from '../content/loadContent.js'
import { isLessonRead, getCardStats } from '../lib/progress.js'
import { stripInline } from '../lib/inline.js'
import { RING } from '../components/nav.jsx'

// The brand button sits on a card, so its ring needs an offset in the card's
// colour or it disappears into the button's own blue.
const RING_ON_SURFACE = `${RING} focus-visible:ring-offset-2 focus-visible:ring-offset-surface`

// Some blurbs run to six or seven lines on a phone, which pushed the lessons
// (the reason you came) below the fold. Clamp to three lines and offer "more"
// only when the text really was cut off — measured, not guessed from length.
function Blurb({ text }) {
  const ref = useRef(null)
  const [open, setOpen] = useState(false)
  const [clamped, setClamped] = useState(false)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => {
      if (open) return
      setClamped(el.scrollHeight - el.clientHeight > 1)
    }
    measure()
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null
    ro?.observe(el)
    return () => ro?.disconnect()
  }, [text, open])

  if (!text) return null
  return (
    <div className="mt-3">
      <p ref={ref} id="topic-blurb" className={`text-muted print:line-clamp-none ${open ? '' : 'line-clamp-3'}`}>
        {text}
      </p>
      {(clamped || open) && (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="topic-blurb"
          className={`mt-1 rounded text-sm font-medium text-brand-soft hover:underline print:hidden ${RING}`}
        >
          {open ? 'Show less' : 'Show more'}
        </button>
      )}
    </div>
  )
}

export default function TopicPage() {
  const { topicId } = useParams()
  const topic = getTopic(topicId)

  if (!topic) {
    return (
      <div className="rounded-2xl border border-line/10 bg-surface p-8 text-center text-muted">
        That topic doesn't exist (yet).{' '}
        <Link to="/" className="text-brand-soft underline">
          Back to topics
        </Link>
      </div>
    )
  }

  const cards = getCardStats(topic.flashcards)

  // Where to pick up: the first lesson not yet marked read. Lessons are meant
  // to be read in order, so "first unread" beats "most recently opened".
  const readCount = topic.lessons.filter((l) => isLessonRead(topic.id, l.slug)).length
  const nextIndex = topic.lessons.findIndex((l) => !isLessonRead(topic.id, l.slug))
  const nextLesson = nextIndex === -1 ? null : topic.lessons[nextIndex]
  const related = topic.related.map(getTopic).filter(Boolean)

  const actions = []
  if (topic.flashcards.length > 0) {
    actions.push({
      to: `/flashcards/${topic.id}`,
      icon: '🃏',
      label:
        cards.reviews > 0
          ? `Review ${cards.reviews} due card${cards.reviews === 1 ? '' : 's'}`
          : `Study ${cards.total} cards`,
      primary: true,
    })
  }
  if (topic.lessons.length > 1) {
    actions.push({ to: `/review/${topic.id}`, icon: '📝', label: 'Review sheet' })
  }
  // Only a topic whose lessons have word tables gets a glossary, so a tech
  // topic shows no link to an empty page.
  if (getGlossary(topic.id).entries.length > 0) {
    actions.push({ to: `/glossary/${topic.id}`, icon: '🔤', label: 'Glossary' })
  }
  for (const page of topic.reference) {
    actions.push({ to: `/reference/${topic.id}/${page.slug}`, icon: '📑', label: stripInline(page.title) })
  }
  if (topic.interview.length > 0) {
    actions.push({
      to: `/interview/${topic.id}`,
      icon: topic.interviewEmoji,
      label: `${topic.interview.length} ${topic.interviewNoun}`,
    })
  }
  // The primary spans the row; secondaries pair up, and an odd one out takes
  // the full width rather than leaving a hole beside it.
  const secondaries = actions.filter((a) => !a.primary)
  for (const a of actions) a.wide = a.primary || (secondaries.length % 2 === 1 && a === secondaries.at(-1))

  return (
    <div className="space-y-6">
      <Link to="/" className={`inline-block rounded py-1 text-sm text-muted hover:text-body ${RING}`}>
        ← All topics
      </Link>

      <header className="rounded-2xl border border-line/10 bg-surface p-5 sm:p-6">
        <div className="flex items-center gap-3 sm:gap-4">
          <span
            className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-2xl sm:h-14 sm:w-14 sm:text-3xl"
            style={{ background: `${topic.accent}22` }}
            aria-hidden="true"
          >
            {topic.emoji}
          </span>
          <h1 className="min-w-0 text-xl font-bold text-strong sm:text-2xl">{topic.title}</h1>
        </div>

        {/* Keyed so following a Related topic starts collapsed again. */}
        <Blurb key={topic.id} text={topic.blurb} />

        {topic.lessons.length > 0 && (
          <div className="mt-4 flex items-center gap-3">
            <div
              role="progressbar"
              aria-label="Lessons read"
              aria-valuemin={0}
              aria-valuemax={topic.lessons.length}
              aria-valuenow={readCount}
              className="h-1.5 flex-1 overflow-hidden rounded-full bg-fill/10"
            >
              <div
                className="h-full rounded-full transition-all"
                style={{ width: `${Math.round((readCount / topic.lessons.length) * 100)}%`, background: topic.accent }}
              />
            </div>
            <span className="shrink-0 text-xs text-muted">
              {readCount} of {topic.lessons.length} lessons read
            </span>
          </div>
        )}

        {actions.length > 0 && (
          // Phone: the main action full width, the rest two-up beneath it, so
          // every button lines up instead of stacking at three widths.
          <div className="mt-5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
            {actions.map((a) => (
              <Link
                key={a.to}
                to={a.to}
                className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-center text-sm font-medium leading-tight transition sm:gap-2 sm:px-4 sm:text-base ${
                  a.primary
                    ? `bg-brand text-ink hover:bg-brand-soft ${RING_ON_SURFACE}`
                    : `border border-line/10 bg-fill/5 text-body hover:bg-fill/10 ${RING}`
                } ${a.wide ? 'col-span-2' : ''}`}
              >
                <span aria-hidden="true">{a.icon}</span>
                <span>{a.label}</span>
              </Link>
            ))}
          </div>
        )}
      </header>

      {topic.lessons.length > 0 && (
        nextLesson ? (
          <Link
            to={`/topic/${topic.id}/lesson/${nextLesson.slug}`}
            className={`flex items-center gap-4 rounded-2xl border border-brand/40 bg-brand/10 px-5 py-4 transition hover:bg-brand/20 ${RING}`}
          >
            <span className="text-2xl" aria-hidden="true">
              ▶
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs text-brand-soft">
                {readCount === 0 ? 'Start here' : 'Up next'}
              </span>
              <span className="block font-medium text-strong">
                {nextIndex + 1}. {nextLesson.title}
              </span>
            </span>
            <span className="text-faint">→</span>
          </Link>
        ) : (
          <div className="rounded-2xl border border-success/30 bg-success/10 px-5 py-4 text-success">
            ✓ All {topic.lessons.length} lessons read. Lovely work.
            {topic.flashcards.length > 0 && ' Keep it fresh with the flashcards.'}
          </div>
        )
      )}

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">
          Lessons ({topic.lessons.length})
        </h2>
        <ol className="space-y-2">
          {topic.lessons.map((lesson, i) => {
            const read = isLessonRead(topic.id, lesson.slug)
            return (
              <li key={lesson.slug}>
                <Link
                  to={`/topic/${topic.id}/lesson/${lesson.slug}`}
                  className={`flex items-center gap-4 rounded-xl border border-line/10 bg-surface px-4 py-3 transition hover:border-line/20 hover:bg-surface/70 ${RING}`}
                >
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-semibold ${
                      read ? 'bg-success/20 text-success' : 'bg-fill/5 text-muted'
                    }`}
                  >
                    {read ? '✓' : i + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium text-strong">{lesson.title}</span>
                    <span className="text-xs text-faint">{lesson.minutes} min read</span>
                  </span>
                  <span className="text-faint">→</span>
                </Link>
              </li>
            )
          })}
        </ol>
      </section>

      {related.length > 0 && (
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">
            Related topics
          </h2>
          <div className="flex flex-wrap gap-2">
            {related.map((r) => (
              <Link
                key={r.id}
                to={`/topic/${r.id}`}
                className={`flex min-h-[44px] items-center gap-2 rounded-xl border border-line/10 bg-surface px-3 py-2 transition hover:border-line/20 ${RING}`}
              >
                <span aria-hidden="true">{r.emoji}</span>
                <span className="font-medium text-strong">{r.title}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
