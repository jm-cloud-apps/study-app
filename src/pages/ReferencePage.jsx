import { memo, useEffect, useMemo, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getGlossary, getReference, getTopic } from '../content/loadContent.js'
import Prose from '../components/Prose.jsx'
import {
  ContentsDisclosure,
  ContentsSidebar,
  splitTitle,
  useSectionHeadings,
} from '../components/LessonContents.jsx'
import { RING } from '../components/nav.jsx'

// Memoised so the contents list settling never re-parses the Markdown.
const ReferenceBody = memo(Prose)

// A topic's reference pages: content/<topic>/reference/*.md, such as a
// one-page grammar summary. Laid out like a lesson (same Prose, same 38rem
// reading measure, same "On this page"), minus the parts that only make sense
// for a lesson: no read mark, no previous / next.
export default function ReferencePage() {
  const { topicId, slug } = useParams()
  const data = getReference(topicId, slug)
  const bodyRef = useRef(null)

  const found = Boolean(data)
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [topicId, slug, found])

  const markdown = data?.page.markdown || ''
  const parts = useMemo(() => splitTitle(markdown), [markdown])
  const headings = useSectionHeadings(bodyRef, parts)

  if (!data) {
    const topic = getTopic(topicId)
    return (
      <div className="rounded-2xl border border-line/10 bg-surface p-8 text-center text-muted">
        That page isn't here.{' '}
        <Link to={topic ? `/topic/${topic.id}` : '/'} className="text-brand-soft underline">
          {topic ? `Back to ${topic.title}` : 'Back to topics'}
        </Link>
      </div>
    )
  }

  const { topic, page } = data
  const hasGlossary = getGlossary(topic.id).entries.length > 0

  return (
    <article className="mx-auto max-w-3xl lg:max-w-none">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
        <Link to="/" className="hover:text-body">
          Topics
        </Link>
        <span>/</span>
        <Link to={`/topic/${topic.id}`} className="hover:text-body">
          {topic.title}
        </Link>
        <span className="ml-auto text-xs text-faint">Reference · {page.minutes} min</span>
      </div>

      <div className="mt-6 lg:grid lg:grid-cols-[minmax(0,1fr)_13rem] lg:gap-12">
        <div className="min-w-0 space-y-8">
          <div className="animate-rise">
            {parts.title && <ReferenceBody markdown={parts.title} measure />}
            <div className="lg:hidden">
              <ContentsDisclosure key={page.slug} headings={headings} />
            </div>
            <div ref={bodyRef}>
              <ReferenceBody markdown={parts.body} measure />
            </div>
          </div>

          <nav aria-label="More from this topic" className="flex flex-wrap items-stretch gap-3">
            <Link
              to={`/topic/${topic.id}`}
              className={`min-w-0 flex-1 rounded-xl border border-line/10 bg-surface p-4 transition hover:border-line/20 ${RING}`}
            >
              <div className="text-xs text-faint">← Back</div>
              <div className="mt-0.5 font-medium text-strong">{topic.title} lessons</div>
            </Link>
            {hasGlossary && (
              <Link
                to={`/glossary/${topic.id}`}
                className={`min-w-0 flex-1 rounded-xl border border-line/10 bg-surface p-4 text-right transition hover:border-line/20 ${RING}`}
              >
                <div className="text-xs text-faint">Look a word up</div>
                <div className="mt-0.5 font-medium text-strong">Glossary →</div>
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
