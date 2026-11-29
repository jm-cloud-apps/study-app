// A topic's glossary, read out of its own lesson tables.
//
// A language topic already lists its vocabulary in tables like
//
//   | Ilocano | Meaning |        | Word | Meaning | Example |
//   |---|---|                    |---|---|---|
//   | **Wen.** | Yes. |          | **ken** | and | … |
//
// so the glossary is those rows, A to Z, each linked to the lesson that
// teaches it. Built from the lessons rather than kept as a separate list, it
// can never hold a word the lessons don't teach, and it can't drift out of
// step when a lesson changes. Plain JavaScript with no imports from the app,
// so scripts/validate-content.mjs can run the same parser and print counts.
//
// Which tables count (CONTENT_GUIDE section 6 says the same, for authors):
//   - The first column's header names the headword: the topic's language
//     ("Ilocano", "Tagalog": its title or id), "Word", a word class ("Verb",
//     "Adjective", "Phrase", "Particle"), or nothing at all.
//   - A later column's header names the meaning: it contains "Meaning" or
//     "English", or it is "Use", "Job", or "In <language>" (the false-friends
//     table: "Word | In Tagalog | In Ilocano"), and no "Example" column comes
//     before it (in "Word | Example | Meaning" the meaning is the example's).
//   - Anything else is a grammar grid, a number chart or a pronunciation
//     table, not a word list, and is left alone. So is every table under a
//     `## Dialogue` heading: those rows are sentences in a conversation.
//   - A two-up table (`| Tagalog | English | | Tagalog | English |`) is read
//     as two tables side by side.

import { stripInline } from './inline.js'

const HEADWORD_HEADERS = new Set(['word', 'verb', 'adjective', 'phrase', 'particle', ''])
const MEANING_EXACT = new Set(['use', 'job'])

// Lowercase, single-spaced, no markup.
function plainHeader(cell) {
  return stripInline(cell).trim().replace(/\s+/g, ' ').toLowerCase()
}

// Split one Markdown table row into cells. Pipes inside `code` or escaped as
// \| belong to the cell, not the table.
export function splitRow(line) {
  let s = line.trim()
  if (s.startsWith('|')) s = s.slice(1)
  if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1)
  const cells = []
  let cell = ''
  let inCode = false
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]
    if (ch === '\\' && s[i + 1] === '|') {
      cell += '|'
      i++
    } else if (ch === '`') {
      inCode = !inCode
      cell += ch
    } else if (ch === '|' && !inCode) {
      cells.push(cell.trim())
      cell = ''
    } else {
      cell += ch
    }
  }
  cells.push(cell.trim())
  return cells
}

const DELIMITER = /^\s*\|?\s*:?-{1,}:?\s*(\|\s*:?-{1,}:?\s*)*\|?\s*$/

/**
 * Every GFM table in a lesson, with the `##` section it sits in.
 * Returns [{ section, header: [cells], rows: [[cells]], line, rowLines }]:
 * `line` is the header's 1-based line number and `rowLines` each row's, so
 * the content validator can point at the line it means.
 */
export function findTables(markdown) {
  const lines = String(markdown || '').split('\n')
  const tables = []
  let section = ''
  let inFence = false
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence
      continue
    }
    if (inFence) continue
    const h2 = line.match(/^##\s+(.+?)\s*#*\s*$/)
    if (h2) {
      section = stripInline(h2[1]).trim()
      continue
    }
    if (!line.trim().startsWith('|') || !DELIMITER.test(lines[i + 1] || '')) continue
    const header = splitRow(line)
    const rows = []
    const rowLines = []
    let j = i + 2
    while (j < lines.length && lines[j].trim().startsWith('|')) {
      rows.push(splitRow(lines[j]))
      rowLines.push(j + 1)
      j++
    }
    tables.push({ section, header, rows, line: i + 1, rowLines })
    i = j - 1
  }
  return tables
}

// A two-up table repeats its columns after an empty spacer column (empty
// header, empty in every row). Split it into its halves. An empty header over
// a column that does hold text is a real, unlabelled column and stays put.
function columnGroups(header, rows) {
  const spacer = (c) => c > 0 && header[c] === '' && rows.every((r) => !(r[c] || '').trim())
  const groups = []
  let current = []
  for (let c = 0; c < header.length; c++) {
    if (spacer(c)) {
      if (current.length) groups.push(current)
      current = []
    } else current.push(c)
  }
  if (current.length) groups.push(current)
  return groups
}

function isMeaningHeader(h, languages) {
  if (/\bmeaning\b/.test(h) || /\benglish\b/.test(h) || MEANING_EXACT.has(h)) return true
  return languages.some((lang) => h === `in ${lang}`)
}

/**
 * The word lists in one lesson: [{ word, meaning }], in document order.
 * `word` is plain text (markup stripped); `meaning` keeps the lesson's inline
 * marks (**bold**, *italic*) so the page can render them.
 */
export function wordRows(markdown, languages) {
  const langs = languages.map((l) => String(l).trim().toLowerCase()).filter(Boolean)
  const out = []
  for (const table of findTables(markdown)) {
    if (/^dialogue\b/i.test(table.section)) continue
    const header = table.header.map(plainHeader)
    for (const cols of columnGroups(header, table.rows)) {
      const first = header[cols[0]]
      if (!HEADWORD_HEADERS.has(first) && !langs.includes(first)) continue
      // "Word | Example | Meaning": that Meaning glosses the example sentence,
      // not the word, so only a meaning column before any Example counts.
      let meaningCol
      for (const c of cols.slice(1)) {
        if (/^example/.test(header[c])) break
        if (isMeaningHeader(header[c], langs)) {
          meaningCol = c
          break
        }
      }
      if (meaningCol === undefined) continue
      for (const row of table.rows) {
        const word = stripInline(row[cols[0]] || '').trim().replace(/\s+/g, ' ')
        const meaning = (row[meaningCol] || '').trim()
        if (!/\p{L}/u.test(word) || !meaning) continue
        out.push({ word, meaning })
      }
    }
  }
  return out
}

// "Agyamanak." and "Agyamanak!" are the same headword; "búkas" and "bukás"
// are not (Tagalog: "open" and "tomorrow"), so accents stay in the key.
export function headwordKey(word) {
  return String(word || '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/^[\s.,;:!?¡¿…"'“”‘’]+|[\s.,;:!?¡¿…"'“”‘’]+$/g, '')
}

// For sorting, letter headings and the filter box: accents off, so "bukás"
// files under B and typing "bukas" finds it.
export function foldText(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
}

// One cell can hold alternatives: "**nanang** / **inang**", "**Saan.** /
// **Haan.**", "**kukuami** · **kukuatayo** · …". They stay one entry, as the
// lesson shows them; this split exists only so a single alternative can be
// left out (see `exclude` below).
const ALTERNATIVE = /\s+([/·])\s+/

function dropExcluded(word, meaning, excluded) {
  const parts = word.split(ALTERNATIVE)
  const alts = parts.filter((_, i) => i % 2 === 0)
  const keep = alts.map((a) => !excluded.has(headwordKey(a)))
  const dropped = keep.filter((k) => !k).length
  if (dropped === 0) return { word, meaning, dropped }
  if (dropped === alts.length) return { word: '', meaning, dropped }
  const sep = parts[1] || '/'
  // "**anak** / **annak** | child / children (offspring)" pairs its glosses
  // with its words, one for one. When the meaning has exactly as many
  // " / "-separated parts as the cell has words, the gloss of a word that's
  // left out goes too, so "anak" doesn't read as "child / children".
  const glosses = meaning.split(` ${sep} `)
  const paired = glosses.length === alts.length
  return {
    word: alts.filter((_, i) => keep[i]).join(` ${sep} `),
    meaning: paired ? glosses.filter((_, i) => keep[i]).join(` ${sep} `) : meaning,
    dropped,
  }
}

const collator = new Intl.Collator('en', { sensitivity: 'base', numeric: true })

/**
 * Build a topic's glossary.
 *
 * @param lessons   [{ slug, title, markdown }] in lesson order
 * @param languages names a headword column can carry (the topic's title and id)
 * @param exclude   headwords to leave out (topic.json `glossaryExclude`): words
 *                  still waiting on a native speaker's check
 * @returns { entries: [{ key, word, meaning, letter, lesson: { slug, title, n } }],
 *            excluded: how many listed words were left out }
 *
 * A headword that several lessons list is one entry, linked to the first
 * lesson that teaches it, with that lesson's meaning.
 */
export function buildGlossary({ lessons = [], languages = [], exclude = [] } = {}) {
  const excluded = new Set(exclude.map(headwordKey).filter(Boolean))
  const byKey = new Map()
  let left = 0
  lessons.forEach((lesson, i) => {
    for (const row of wordRows(lesson.markdown, languages)) {
      const kept = dropExcluded(row.word, row.meaning, excluded)
      left += kept.dropped
      const key = headwordKey(kept.word)
      if (!key || byKey.has(key)) continue
      const folded = foldText(key)
      const initial = folded.match(/[a-z]/)?.[0]
      byKey.set(key, {
        key,
        word: kept.word,
        meaning: kept.meaning,
        letter: initial && folded.indexOf(initial) === 0 ? initial.toUpperCase() : '#',
        lesson: { slug: lesson.slug, title: lesson.title, n: i + 1 },
        _sort: folded,
      })
    }
  })
  // Anything not starting with a letter files under "#", ahead of A.
  const entries = [...byKey.values()].sort(
    (a, b) =>
      (b.letter === '#') - (a.letter === '#') ||
      collator.compare(a._sort, b._sort) ||
      (a.key < b.key ? -1 : a.key > b.key ? 1 : 0),
  )
  for (const e of entries) delete e._sort
  return { entries, excluded: left }
}

/** Entries whose headword or meaning contains every word of the query. */
export function filterGlossary(entries, query) {
  const terms = foldText(query).split(/\s+/).filter(Boolean)
  if (terms.length === 0) return entries
  return entries.filter((e) => {
    const hay = `${foldText(e.word)} ${foldText(stripInline(e.meaning))}`
    return terms.every((t) => hay.includes(t))
  })
}
