import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'

// Rendered Markdown for lessons, model answers and the review sheet.
//
// Tables get their own horizontal scroller. A five-column conjugation table is
// wider than a phone, and without a wrapper it pushes the whole page sideways;
// with one, only the table scrolls and the prose around it stays put.
const COMPONENTS = {
  table: ({ node, ...props }) => (
    <div className="table-scroll">
      <table {...props} />
    </div>
  ),
}

export default function Prose({ markdown, highlight = true, measure = false, className = '' }) {
  return (
    <div className={`lesson-prose ${measure ? 'reading-measure' : ''} ${className}`}>
      <Markdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={highlight ? [rehypeHighlight] : []}
        components={COMPONENTS}
      >
        {markdown}
      </Markdown>
    </div>
  )
}
