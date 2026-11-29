// The tiny inline-markup dialect used by card text, interview questions and
// search results.
//
// Card text is deliberately NOT full Markdown — a card answer is prose that
// happens to contain command names, and running it through a Markdown parser
// would reinterpret things authors never meant as markup (`1)` as a list,
// `<<<<<<<` as HTML). We support exactly the three marks the content uses:
//
//   `code`      -> inline code, the way a command or filename should look
//   **bold**    -> emphasis on the one phrase the card is really about
//   *italic*    -> a word quoted from another language ("Tagalog *ang*")
//
// Anything else, including newlines, is left exactly as written.
//
// It is a small left-to-right scanner rather than a chain of regex splits so
// that bold can WRAP code (`**\`k\` alias**`), which the content does often
// and which a code-first split left as stray asterisks on screen.

// Italic is the risky one: `*` is also a glob (`*.tfvars`, `origin/*`) and
// a jsonpath wildcard (`items[*]`). So an opening star must not follow a
// word, a slash or a square bracket, and must come before a letter, digit,
// quote, parenthesis or hyphen; the closing star must follow a non-space and
// not run into a word. That is
// stricter than CommonMark on purpose: a missed italic shows two asterisks,
// a wrong one silently changes what a command says.
const ITALIC = /(?<![\p{L}\p{N}_*\\/[\]`])\*(?=[\p{L}\p{N}'"‘“(-])([^*\n]+?)(?<![\s*])\*(?![\p{L}\p{N}_*])/gu

function italics(text, out) {
  let last = 0
  for (const m of text.matchAll(ITALIC)) {
    if (m.index > last) out.push({ type: 'text', text: text.slice(last, m.index) })
    out.push({ type: 'em', text: m[1] })
    last = m.index + m[0].length
  }
  if (last < text.length) out.push({ type: 'text', text: text.slice(last) })
}

// Index of the matching closing backtick, or -1.
function codeEnd(text, i) {
  const end = text.indexOf('`', i + 1)
  return end > i + 1 ? end : -1
}

// Index of the `**` that closes a bold run opened just before `from`: the next
// one, outside any code span, with a non-space right before it.
function boldEnd(text, from) {
  for (let j = from; j < text.length; j++) {
    if (text[j] === '`') {
      const end = codeEnd(text, j)
      if (end !== -1) {
        j = end
        continue
      }
    }
    if (text[j] === '*' && text[j + 1] === '*' && j > from && /\S/.test(text[j - 1])) return j
  }
  return -1
}

/**
 * Split text into tokens: { type: 'text' | 'code' | 'em', text } and
 * { type: 'strong', children }. Never throws; unmatched marks stay as text.
 */
export function parseInline(text, { bold = true } = {}) {
  const out = []
  if (typeof text !== 'string' || !text) return out
  let buf = ''
  const flush = () => {
    if (buf) italics(buf, out)
    buf = ''
  }
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (ch === '`') {
      const end = codeEnd(text, i)
      if (end !== -1) {
        flush()
        out.push({ type: 'code', text: text.slice(i + 1, end) })
        i = end
        continue
      }
    }
    if (bold && ch === '*' && text[i + 1] === '*' && /\S/.test(text[i + 2] || '')) {
      const end = boldEnd(text, i + 2)
      if (end !== -1) {
        flush()
        out.push({ type: 'strong', children: parseInline(text.slice(i + 2, end), { bold: false }) })
        i = end + 1
        continue
      }
    }
    buf += ch
  }
  flush()
  return out
}

/** The same text with the marks removed — for snippets, titles and matching. */
export function stripInline(text) {
  const plain = (tokens) =>
    tokens.map((t) => (t.type === 'strong' ? plain(t.children) : t.text)).join('')
  return plain(parseInline(text))
}
