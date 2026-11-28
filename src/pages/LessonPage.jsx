import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { getLesson } from '../content/loadContent.js'
import { isLessonRead, markLessonRead, markLessonUnread } from '../lib/progress.js'
import { rememberLesson } from '../lib/recent.js'
import { slugify } from '../lib/scroll.js'
import { stripInline } from '../lib/inline.js'
import Prose from '../components/Prose.jsx'
import CardText from '../components/CardText.jsx'
import ReadingProgress from '../components/ReadingProgress.jsx'
import { ContentsDisclosure, ContentsSidebar } from '../components/LessonContents.jsx'

// Memoised so the page's own state (contents list, the "marked as read" note)
// never re-parses the lesson Markdown.
const LessonBody = memo(Prose)

// The title line is rendered on its own so the phone "Contents" disclosure can
// sit between the title and the first section, where you'd look for it.
function splitTitle(markdown) {
  const m = markdown.match(/^\s*(#\s+[^\n]+)\n?([\s\S]*)$/)
  return m ? { title: m[1], body: m[2] } : { title: '', body: markdown }
}

export default function LessonPage() {
  const { topicId, slug } = useParams()
  const data = getLesson(topicId, slug)
  const navigate = useNavigate()
  const location = useLocation()
  const articleRef = useRef(null)
  const bodyRef = useRef(null)
  const [headings, setHeadings] = useState([])

  // Scroll to top whenever we move between lessons, and remember this one
  // for the home page's "pick up where you left off". Keyed on whether the
  // lesson exists, not on `data` itself: getLesson() builds a new object every
  // render, so depending on it scrolled you back to the top on any re-render —
  // marking the lesson read, for one.
  const found = Boolean(data)
  useEffect(() => {
    window.scrollTo({ top: 0 })
    if (found) rememberLesson(topicId, slug)
  }, [topicId, slug, found])

  // ← / → step between lessons. Ignored while typing, with modifiers held
  // (browser back/forward shortcuts), or while a dialog such as search is open.
  const prevSlug = data?.prev?.slug
  const nextSlug = data?.next?.slug
  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.defaultPrevented) return
      if (/^(input|textarea|select)$/i.test(e.target?.tagName || '') || e.target?.isContentEditable) return
      if (document.querySelector('[role="dialog"]')) return
      const to = e.key === 'ArrowLeft' ? prevSlug : e.key === 'ArrowRight' ? nextSlug : null
      if (!to) return
      e.preventDefault()
      navigate(`/topic/${topicId}/lesson/${to}`)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate, topicId, prevSlug, nextSlug])

  const markdown = data?.lesson.markdown || ''
  const parts = useMemo(() => splitTitle(markdown), [markdown])

  // Build "On this page" from the rendered `##` headings, giving each an id to
  // jump to. Read back from the DOM rather than re-parsed from the Markdown, so
  // the list always matches what's on screen, inline code and all.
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
  }, [parts])

  // "Mark as read & next lesson" lands here with a note about the lesson just
  // finished, so the undo that used to sit under it is still one tap away.
  const justRead = location.state?.markedRead
  const [noteDismissed, setNoteDismissed] = useState(null)
  const showNote = justRead && noteDismissed !== location.key

  if (!data) {
    return (
      <div className="rounded-2xl border border-line/10 bg-surface p-8 text-center text-muted">
        Lesson not found.{' '}
        <Link to="/" className="text-brand-soft underline">
          Back to topics
        </Link>
      </div>
    )
  }

  const { topic, lesson, prev, next } = data
  const read = isLessonRead(topic.id, lesson.slug)
  const position = topic.lessons.findIndex((l) => l.slug === lesson.slug) + 1

  const markReadAndContinue = () => {
    markLessonRead(topic.id, lesson.slug)
    if (next) {
      navigate(`/topic/${topic.id}/lesson/${next.slug}`, {
        state: { markedRead: { slug: lesson.slug, title: lesson.title } },
      })
    }
  }

  return (
    <article className="mx-auto max-w-3xl lg:max-w-none">
      <ReadingProgress targetRef={articleRef} resetKey={lesson.slug} />

      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
        <Link to="/" className="hover:text-body">
          Topics
        </Link>
        <span>/</span>
        <Link to={`/topic/${topic.id}`} className="hover:text-body">
          {topic.title}
        </Link>
        <span className="ml-auto text-xs text-faint">
          Lesson {position} of {topic.lessons.length} · {lesson.minutes} min
          <span className="hidden sm:inline"> · ← → to move</span>
        </span>
      </div>

      {showNote && (
        <div
          role="status"
          className="mt-4 flex animate-rise flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-success/30 bg-success/10 px-4 py-2.5 text-sm"
        >
          <span className="text-success">✓ Marked “{stripInline(justRead.title)}” as read.</span>
          <button
            onClick={() => {
              markLessonUnread(topic.id, justRead.slug)
              setNoteDismissed(location.key)
            }}
            className="text-muted underline underline-offset-2 hover:text-body"
          >
            Undo
          </button>
          <button
            onClick={() => setNoteDismissed(location.key)}
            aria-label="Dismiss"
            className="ml-auto rounded px-1 text-muted hover:text-body"
          >
            ✕
          </button>
        </div>
      )}

      <div className="mt-6 lg:grid lg:grid-cols-[minmax(0,1fr)_13rem] lg:gap-12">
        <div className="min-w-0 space-y-8">
          <div ref={articleRef} className="animate-rise">
            {parts.title && <LessonBody markdown={parts.title} measure />}
            <div className="lg:hidden">
              <ContentsDisclosure key={lesson.slug} headings={headings} />
            </div>
            <div ref={bodyRef}>
              <LessonBody markdown={parts.body} measure />
            </div>
          </div>

          <EndOfLesson
            topic={topic}
            next={next}
            read={read}
            onMarkRead={markReadAndContinue}
            onUndo={() => markLessonUnread(topic.id, lesson.slug)}
          />

          <nav aria-label="Lessons" className="flex items-stretch justify-between gap-3">
            {prev ? (
              <Link
                to={`/topic/${topic.id}/lesson/${prev.slug}`}
                className="min-w-0 flex-1 rounded-xl border border-line/10 bg-surface p-4 transition hover:border-line/20"
              >
                <div className="text-xs text-faint">← Previous</div>
                <div className="mt-0.5 font-medium text-strong">
                  <CardText text={prev.title} />
                </div>
              </Link>
            ) : (
              <span className="flex-1" />
            )}
            {next ? (
              <Link
                to={`/topic/${topic.id}/lesson/${next.slug}`}
                className="min-w-0 flex-1 rounded-xl border border-line/10 bg-surface p-4 text-right transition hover:border-line/20"
              >
                <div className="text-xs text-faint">Next →</div>
                <div className="mt-0.5 font-medium text-strong">
                  <CardText text={next.title} />
                </div>
              </Link>
            ) : (
              <Link
                to={`/topic/${topic.id}`}
                className="min-w-0 flex-1 rounded-xl border border-line/10 bg-surface p-4 text-right transition hover:border-line/20"
              >
                <div className="text-xs text-faint">Last lesson</div>
                <div className="mt-0.5 font-medium text-strong">Back to {topic.title} →</div>
              </Link>
            )}
          </nav>
        </div>

        <aside className="hidden lg:block">
          <ContentsSidebar headings={headings} />
        </aside>
      </div>
    </article>
  )
}

// One clear thing to do when you reach the end: mark it read and carry on.
// The button used to fire and change nothing on screen, so the read state is
// shown in place — with an undo, because a stray tap shouldn't stick.
function EndOfLesson({ topic, next, read, onMarkRead, onUndo }) {
  if (read) {
    return (
      <div className="rounded-2xl border border-success/30 bg-success/10 p-5 text-center">
        <p className="font-medium text-success">
          ✓ Marked as read — nice work.{!next && ' That was the last lesson in this topic. 🎉'}
        </p>
        {next ? (
          <Link
            to={`/topic/${topic.id}/lesson/${next.slug}`}
            className="mt-4 inline-flex max-w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 font-semibold text-ink shadow-lg shadow-brand/20 transition hover:bg-brand-soft"
          >
            <span className="min-w-0 truncate">Next lesson: {stripInline(next.title)}</span>
            <span aria-hidden="true">→</span>
          </Link>
        ) : (
          <Link
            to={`/flashcards/${topic.id}`}
            className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 font-semibold text-ink shadow-lg shadow-brand/20 transition hover:bg-brand-soft"
          >
            Lock it in with flashcards <span aria-hidden="true">→</span>
          </Link>
        )}
        <div>
          <button onClick={onUndo} className="mt-3 text-sm text-muted underline underline-offset-2 hover:text-body">
            Not quite yet — undo
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-line/10 bg-surface p-5 text-center">
      <p className="text-body">
        {next
          ? 'Finished reading? Mark it done and go straight on to the next one.'
          : "That's the last lesson in this topic. Mark it done to finish."}
      </p>
      <button
        onClick={onMarkRead}
        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 font-semibold text-ink shadow-lg shadow-brand/20 transition hover:bg-brand-soft sm:w-auto"
      >
        {next ? (
          <>
            ✓ Mark as read &amp; next lesson <span aria-hidden="true">→</span>
          </>
        ) : (
          '✓ Mark as read'
        )}
      </button>
      {next && <p className="mt-2 text-xs text-faint">Up next: {stripInline(next.title)}</p>}
    </div>
  )
}
