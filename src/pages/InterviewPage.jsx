import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { getTopic, TOPICS, ALL_INTERVIEW } from '../content/loadContent.js'
import CardText from '../components/CardText.jsx'
import Prose from '../components/Prose.jsx'
import { scrollToElement, slugify } from '../lib/scroll.js'
import { useStuckToBottom } from '../lib/useStuck.js'

// Section chips stop being a shortcut and start being a wall somewhere past
// a dozen or so (the all-topics view has fifty-odd categories).
const MAX_SECTION_CHIPS = 16

// Mock-interview segment: a read-and-reveal drill. Unlike flashcards (a graded
// spaced-repetition session), interview questions are meant to be talked through
// out loud, then checked against a model answer — so this is a calm list,
// not a timed deck. "One at a time" is the same drill with nothing else on
// screen; it still doesn't grade.
export default function InterviewPage() {
  const { topicId } = useParams()
  const topic = topicId ? getTopic(topicId) : null
  const questions = topicId ? topic?.interview || [] : ALL_INTERVIEW
  const title = topic ? topic.title : 'Everything'

  // A topic may relabel this segment (an exam topic ships practice tasks rather
  // than interview questions); these are the mock-interview defaults.
  const heading = topic?.interviewTitle || 'Interview prep'
  const emoji = topic?.interviewEmoji || '🎤'
  const intro =
    topic?.interviewIntro ||
    "Read each question, say your answer out loud as if an interviewer were across the table, then reveal the model answer and compare. The goal isn't word-for-word recall — it's being able to explain the idea clearly under a little pressure."

  // For the all-topics view, label each question with its source topic.
  const topicById = useMemo(() => Object.fromEntries(TOPICS.map((t) => [t.id, t])), [])

  // Group questions by their category so the page reads like an interview
  // outline, and number them straight through: "question 14" means one thing
  // on the page, not "the 2nd one in whichever section".
  const groups = useMemo(() => {
    const map = new Map()
    for (const q of questions) {
      const key = q.category || 'General'
      if (!map.has(key)) map.set(key, [])
      map.get(key).push(q)
    }
    return [...map.entries()].map(([category, items]) => ({ category, items, id: `section-${slugify(category)}` }))
  }, [questions])
  // The same order the list shows, for numbering and for one-at-a-time.
  const ordered = useMemo(() => groups.flatMap((g) => g.items), [groups])
  const numberOf = useMemo(() => new Map(ordered.map((q, i) => [q.id, i + 1])), [ordered])

  // One-at-a-time lives in the URL (?view=one), so the phone's back gesture
  // returns to the list instead of leaving the page.
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const location = useLocation()
  const focusMode = params.get('view') === 'one'
  const enterFocus = () => navigate({ search: '?view=one' }, { state: { fromList: true } })
  const leaveFocus = () => {
    if (location.state?.fromList) navigate(-1)
    else navigate({ search: '' }, { replace: true })
  }

  if (questions.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line/15 p-10 text-center text-muted">
        Nothing to practise here yet.{' '}
        <Link to={topicId ? `/topic/${topicId}` : '/'} className="text-brand-soft underline">
          {topicId ? 'Back to topic' : 'Browse topics'}
        </Link>
      </div>
    )
  }

  if (focusMode) {
    return (
      <OneAtATime
        key={topicId || 'all'}
        questions={ordered}
        topicById={topicId ? null : topicById}
        heading={heading}
        title={title}
        onExit={leaveFocus}
      />
    )
  }

  return (
    <QuestionList
      topicId={topicId}
      heading={heading}
      emoji={emoji}
      title={title}
      intro={intro}
      questions={questions}
      groups={groups}
      numberOf={numberOf}
      topicById={topicById}
      onPractise={enterFocus}
    />
  )
}

function QuestionList({ topicId, heading, emoji, title, intro, questions, groups, numberOf, topicById, onPractise }) {
  const [revealed, setRevealed] = useState(() => new Set())
  const allRevealed = questions.length > 0 && revealed.size === questions.length

  const toggleAll = () => setRevealed(allRevealed ? new Set() : new Set(questions.map((q) => q.id)))

  const toggleOne = (id) =>
    setRevealed((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })

  const showChips = groups.length > 1 && groups.length <= MAX_SECTION_CHIPS

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link to={topicId ? `/topic/${topicId}` : '/'} className="text-sm text-muted hover:text-body">
        ← {topicId ? 'Back to topic' : 'Home'}
      </Link>

      <header className="animate-rise rounded-3xl border border-line/10 bg-gradient-to-br from-surface to-sunken p-5 sm:p-7">
        <div className="text-4xl">{emoji}</div>
        <h1 className="mt-2 text-2xl font-bold text-strong">
          {heading} · {title}
        </h1>
        <p className="mt-2 max-w-2xl text-muted">{intro}</p>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
          <button
            onClick={onPractise}
            className="rounded-xl bg-brand px-5 py-3 font-semibold text-ink shadow-lg shadow-brand/20 transition hover:bg-brand-soft sm:py-2.5"
          >
            Practise one at a time
          </button>
          <button
            onClick={toggleAll}
            className="rounded-xl bg-fill/5 px-4 py-3 text-sm font-medium text-body transition hover:bg-fill/10 sm:py-2.5"
          >
            {allRevealed ? 'Hide all answers' : 'Reveal all answers'}
          </button>
          <span className="text-center text-sm text-faint sm:text-left">
            {questions.length} question{questions.length === 1 ? '' : 's'} · {groups.length} section
            {groups.length === 1 ? '' : 's'}
          </span>
        </div>
      </header>

      {showChips && (
        <nav aria-label="Jump to a section" className="flex flex-wrap gap-2">
          {groups.map((g) => (
            <button
              key={g.id}
              onClick={() => scrollToElement(document.getElementById(g.id))}
              className="rounded-full border border-line/10 bg-fill/5 px-3 py-1.5 text-sm font-medium text-body transition hover:bg-fill/10"
            >
              {g.category} <span className="text-faint">{g.items.length}</span>
            </button>
          ))}
        </nav>
      )}

      {groups.map(({ category, items, id }) => (
        <section key={category} className="space-y-3">
          <h2 id={id} className="text-sm font-semibold uppercase tracking-wide text-muted outline-none">
            {category}
          </h2>
          <ol className="space-y-3">
            {items.map((q) => {
              const isOpen = revealed.has(q.id)
              const src = !topicId ? topicById[q.topicId] : null
              const answerId = `answer-${q.id.replace(/[^a-z0-9-]/gi, '-')}`
              return (
                <li key={q.id} className="overflow-hidden rounded-2xl border border-line/10 bg-surface">
                  <button
                    onClick={() => toggleOne(q.id)}
                    aria-expanded={isOpen}
                    aria-controls={answerId}
                    className="flex w-full items-start gap-3 px-4 py-4 text-left transition hover:bg-fill/5 sm:px-5"
                  >
                    <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-fill/5 text-xs font-semibold text-muted">
                      {numberOf.get(q.id)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium text-strong">
                        <CardText text={q.q} />
                      </span>
                      <span className="mt-2 flex flex-wrap items-center gap-1.5">
                        {src && (
                          <span className="rounded-full bg-fill/5 px-2 py-0.5 text-[11px] text-muted">
                            {src.emoji} {src.title}
                          </span>
                        )}
                        {(q.tags || []).map((t) => (
                          <span key={t} className="rounded-full bg-brand/10 px-2 py-0.5 text-[11px] text-brand-soft">
                            {t}
                          </span>
                        ))}
                        <span
                          className={`ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                            isOpen ? 'bg-fill/5 text-muted' : 'bg-brand/10 text-brand-soft'
                          }`}
                        >
                          {isOpen ? 'Hide answer' : 'Show answer'}
                          <span aria-hidden="true" className={`transition ${isOpen ? 'rotate-180' : ''}`}>
                            ▾
                          </span>
                        </span>
                      </span>
                    </span>
                  </button>
                  {isOpen && (
                    <div id={answerId} className="min-w-0 border-t border-line/10 bg-sunken/40 px-4 py-4 sm:px-5">
                      <span className="text-xs font-semibold uppercase tracking-wide text-brand-soft">
                        Model answer
                      </span>
                      <Prose markdown={q.a} className="mt-2 max-w-none text-[15px]" />
                    </div>
                  )}
                </li>
              )
            })}
          </ol>
        </section>
      ))}
    </div>
  )
}

// One question, nothing else: say it out loud, reveal, compare, move on.
// Deliberately ungraded — this is rehearsal, not a test.
function OneAtATime({ questions, topicById, heading, title, onExit }) {
  const [index, setIndex] = useState(0)
  const [shown, setShown] = useState(false)
  const cardRef = useRef(null)
  const [barRef, barStuck] = useStuckToBottom()
  const done = index >= questions.length
  const q = questions[Math.min(index, questions.length - 1)]

  const go = useCallback(
    (delta) => {
      setIndex((i) => Math.min(questions.length, Math.max(0, i + delta)))
      setShown(false)
    },
    [questions.length],
  )

  // New question, top of the page — a long model answer left you scrolled
  // halfway down the next one. Focus moves to the question too: left on the
  // Next button, the Space meant for "show answer" would skip a question.
  useEffect(() => {
    window.scrollTo({ top: 0 })
    cardRef.current?.focus({ preventScroll: true })
  }, [index])

  // The app shell hides the phone bottom nav while body[data-focus] is set.
  useEffect(() => {
    document.body.dataset.focus = 'session'
    return () => {
      delete document.body.dataset.focus
    }
  }, [])

  // ← / → to move, Space or Enter to reveal — the flashcard keys, so there's
  // only one set to learn.
  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return
      if (/^(input|textarea|select|button|a)$/i.test(e.target?.tagName || '') && (e.key === ' ' || e.key === 'Enter')) return
      if (/^(input|textarea|select)$/i.test(e.target?.tagName || '')) return
      if (document.querySelector('[role="dialog"]')) return
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        go(1)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        go(-1)
      } else if ((e.key === ' ' || e.key === 'Enter') && !done) {
        e.preventDefault()
        setShown((s) => !s)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, done])

  const src = topicById ? topicById[q.topicId] : null

  return (
    <div className="mx-auto max-w-2xl space-y-4 sm:space-y-5">
      <div className="flex items-center justify-between gap-3 text-sm text-muted">
        <button onClick={onExit} className="-my-2 min-w-0 truncate py-2 text-left hover:text-body">
          ← Back to the list<span className="hidden sm:inline"> · {heading} · {title}</span>
        </button>
        <span aria-live="polite" className="shrink-0">{done ? `All ${questions.length} done` : `${index + 1} of ${questions.length}`}</span>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-fill/10">
        <div
          className="h-full rounded-full bg-brand transition-all"
          style={{ width: `${Math.round(((done ? questions.length : index) / questions.length) * 100)}%` }}
        />
      </div>

      {done ? (
        <div className="animate-rise rounded-3xl border border-line/10 bg-surface p-6 text-center sm:p-8">
          <div className="text-5xl">🌟</div>
          <h1 className="mt-3 text-2xl font-bold text-strong">That's all {questions.length}</h1>
          <p className="mt-2 text-body">
            Saying answers out loud is the hard part, and you did it. Come back to the ones that felt
            shaky — they'll feel easier next time.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <button
              onClick={() => {
                setIndex(0)
                setShown(false)
              }}
              className="rounded-xl bg-brand px-5 py-3 font-medium text-ink hover:bg-brand-soft sm:py-2.5"
            >
              Go round again
            </button>
            <button
              onClick={onExit}
              className="rounded-xl bg-fill/5 px-5 py-3 font-medium text-body hover:bg-fill/10 sm:py-2.5"
            >
              Back to the list
            </button>
          </div>
        </div>
      ) : (
        <>
          <section
            key={q.id}
            ref={cardRef}
            tabIndex={-1}
            aria-label={`Question ${index + 1} of ${questions.length}`}
            className="animate-rise rounded-3xl border border-line/10 bg-surface p-5 outline-none sm:p-7"
          >
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="font-semibold uppercase tracking-wide text-faint">{q.category}</span>
              {src && (
                <span className="rounded-full bg-fill/5 px-2 py-0.5 text-[11px] text-muted">
                  {src.emoji} {src.title}
                </span>
              )}
            </div>
            <h1 className="mt-3 text-xl font-semibold leading-snug text-strong sm:text-2xl">
              <CardText text={q.q} />
            </h1>
            {(q.tags || []).length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {q.tags.map((t) => (
                  <span key={t} className="rounded-full bg-brand/10 px-2 py-0.5 text-[11px] text-brand-soft">
                    {t}
                  </span>
                ))}
              </div>
            )}
            {!shown && (
              <p className="mt-5 text-sm text-muted">
                🗣️ Answer it yourself first — out loud is best — then show the model answer and compare.
              </p>
            )}
          </section>

          {shown ? (
            <div className="animate-rise rounded-2xl border border-brand/30 bg-sunken/40 p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold uppercase tracking-wide text-brand-soft">Model answer</span>
                <button onClick={() => setShown(false)} className="text-xs text-muted underline underline-offset-2 hover:text-body">
                  Hide answer
                </button>
              </div>
              <Prose markdown={q.a} className="mt-2 max-w-none text-[15px]" />
            </div>
          ) : (
            <button
              onClick={() => setShown(true)}
              className="w-full rounded-xl bg-fill/5 py-3.5 font-medium text-body transition hover:bg-fill/10 sm:py-3"
            >
              Show answer
            </button>
          )}

          {/* Previous / Next stay under the thumb on a phone, however long the
              model answer runs. */}
          <div
            ref={barRef}
            className={`sticky -bottom-px z-10 -mx-4 flex gap-2 border-t px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 transition-colors sm:static sm:mx-0 sm:gap-3 sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none ${
              barStuck ? 'border-line/10 bg-ink/95 backdrop-blur' : 'border-transparent'
            }`}
          >
            <button
              onClick={() => go(-1)}
              disabled={index === 0}
              className="flex-1 rounded-xl border border-line/10 bg-surface py-3.5 font-medium text-body transition hover:bg-fill/5 disabled:cursor-not-allowed disabled:opacity-40 sm:py-3"
            >
              ← Previous
            </button>
            <button
              onClick={() => go(1)}
              className="flex-1 rounded-xl bg-brand py-3.5 font-semibold text-ink transition hover:bg-brand-soft sm:py-3"
            >
              {index === questions.length - 1 ? 'Finish' : 'Next →'}
            </button>
          </div>

          <p className="hidden text-center text-xs text-faint sm:block">
            <Kbd>←</Kbd> <Kbd>→</Kbd> to move · <Kbd>Space</Kbd> to show or hide the answer
          </p>
        </>
      )}
    </div>
  )
}

function Kbd({ children }) {
  return (
    <kbd className="rounded border border-line/15 bg-fill/5 px-1.5 py-0.5 font-mono text-[10px] text-muted">
      {children}
    </kbd>
  )
}
