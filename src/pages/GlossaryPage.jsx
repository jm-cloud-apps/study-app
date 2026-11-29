import { useMemo } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { getGlossary, getTopic } from '../content/loadContent.js'
import { filterGlossary } from '../lib/glossary.js'
import { stripInline } from '../lib/inline.js'
import { scrollToElement } from '../lib/scroll.js'
import CardText from '../components/CardText.jsx'
import { RING } from '../components/nav.jsx'

// A topic's words, A to Z, each linked to the lesson that teaches it. Built
// from the lessons' own word tables (src/lib/glossary.js), so it holds exactly
// what the lessons teach. The filter lives in the URL (?q=), so going back
// from a lesson you opened here returns to the same short list.
export default function GlossaryPage({ onOpenSearch }) {
  const { topicId } = useParams()
  const topic = getTopic(topicId)
  const [params, setParams] = useSearchParams()
  const query = params.get('q') || ''
  const glossary = topic ? getGlossary(topic.id) : null

  const shown = useMemo(() => (glossary ? filterGlossary(glossary.entries, query) : []), [glossary, query])
  const groups = useMemo(() => {
    const out = []
    for (const e of shown) {
      const last = out.at(-1)
      if (last && last.letter === e.letter) last.entries.push(e)
      else out.push({ letter: e.letter, entries: [e] })
    }
    return out
  }, [shown])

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

  const total = glossary.entries.length
  const setQuery = (q) => setParams(q ? { q } : {}, { replace: true })

  return (
    <div className="mx-auto max-w-[38rem] space-y-6">
      <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
        <Link to="/" className="hover:text-body">
          Topics
        </Link>
        <span>/</span>
        <Link to={`/topic/${topic.id}`} className="hover:text-body">
          {topic.title}
        </Link>
      </div>

      <header>
        <h1 className="text-2xl font-bold text-strong">
          {topic.emoji} {topic.title}: glossary
        </h1>
        <p className="mt-1 text-muted">
          Every word and phrase the lessons list in their tables, A to Z. Tap a lesson to see a word
          where it was taught.
        </p>
        {glossary.excluded > 0 && (
          <p className="mt-2 text-sm text-faint">
            A few words still waiting on a native speaker's check are left out for now.
          </p>
        )}
      </header>

      {total === 0 ? (
        <div className="rounded-2xl border border-line/10 bg-surface p-6 text-muted">
          <p>
            {topic.title} doesn't have a glossary. One is built from lesson tables that pair words with
            their meanings, and these lessons don't have any yet.
          </p>
          <Link to={`/topic/${topic.id}`} className="mt-3 inline-block text-brand-soft underline">
            Back to {topic.title}
          </Link>
        </div>
      ) : (
        <>
          <div className="space-y-3 print:hidden">
            <div className="relative">
              <span
                className="pointer-events-none absolute inset-y-0 left-3 grid place-items-center text-faint"
                aria-hidden="true"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="h-4 w-4">
                  <circle cx="11" cy="11" r="6.5" />
                  <path d="m20 20-4.2-4.2" />
                </svg>
              </span>
              {/* 16px text on a phone: iOS zooms the page into any smaller field. */}
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Escape' && setQuery('')}
                placeholder={`Filter by ${topic.title} or English`}
                aria-label="Filter the glossary"
                aria-controls="glossary-list"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                className="h-11 w-full rounded-xl border border-line/10 bg-surface pl-9 pr-3 text-base text-strong placeholder:text-faint outline-none transition focus:border-brand focus-visible:ring-2 focus-visible:ring-brand/40 sm:h-10 sm:text-sm"
              />
            </div>
            <p className="text-sm text-muted" aria-live="polite">
              {query.trim() ? `${shown.length} of ${total} match` : `${total} words and phrases`}
            </p>
            {groups.length > 1 && (
              <nav aria-label="Jump to a letter" className="flex flex-wrap gap-1">
                {groups.map(({ letter }) => (
                  <button
                    key={letter}
                    type="button"
                    onClick={() => scrollToElement(document.getElementById(`glossary-${letter}`))}
                    className={`grid h-8 w-8 place-items-center rounded-lg border border-line/10 bg-fill/5 text-sm font-medium text-body transition hover:bg-fill/10 ${RING}`}
                  >
                    {letter}
                  </button>
                ))}
              </nav>
            )}
          </div>

          <div id="glossary-list">
            {shown.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-line/15 px-6 py-8 text-center">
                <p className="text-strong">No word here matches “{query.trim()}” yet.</p>
                <p className="mt-1 text-sm text-muted">
                  Try a shorter piece of it, or the English meaning. Or look through the lessons themselves.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className={`min-h-[44px] rounded-xl border border-line/10 bg-fill/5 px-4 py-2 text-sm font-medium text-body transition hover:bg-fill/10 ${RING}`}
                  >
                    Clear the filter
                  </button>
                  {onOpenSearch && (
                    <button
                      type="button"
                      onClick={onOpenSearch}
                      className={`min-h-[44px] rounded-xl border border-line/10 bg-fill/5 px-4 py-2 text-sm font-medium text-body transition hover:bg-fill/10 ${RING}`}
                    >
                      Search the lessons
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {groups.map(({ letter, entries }) => (
                  <section key={letter} aria-labelledby={`glossary-${letter}`}>
                    <h2
                      id={`glossary-${letter}`}
                      className="border-b border-line/10 pb-1 text-sm font-semibold uppercase tracking-wide text-muted"
                    >
                      {letter}
                    </h2>
                    <dl className="divide-y divide-line/10">
                      {entries.map((e) => (
                        <div key={e.key} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 py-2.5">
                          <dt className="break-words font-semibold text-strong">{e.word}</dt>
                          <dd className="col-start-2 row-start-1 self-start">
                            <Link
                              to={`/topic/${topic.id}/lesson/${e.lesson.slug}`}
                              title={stripInline(e.lesson.title)}
                              aria-label={`Lesson ${e.lesson.n}: ${stripInline(e.lesson.title)}`}
                              className={`inline-block whitespace-nowrap rounded-full bg-fill/5 px-2.5 py-1 text-xs text-muted transition hover:bg-fill/10 hover:text-body ${RING}`}
                            >
                              Lesson {e.lesson.n}
                            </Link>
                          </dd>
                          <dd className="col-span-2 mt-0.5 break-words text-body">
                            <CardText text={e.meaning} />
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </section>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
