// The accuracy rule, checked by `npm run validate:content`.
//
// In a language topic the lessons are the only source of the language: a
// dialogue, a Mixed Review drill or a reference page may use only lines the
// lessons teach. This module checks that for every topic that opts in with a
// content/<topic>/accuracy.json file (CONTENT_GUIDE section 7):
//
//   - Dialogues: every sentence in a lesson's `## Dialogue` table appears in
//     that lesson or an earlier one.
//   - Mixed Review drills (interview.json, category "Mixed Review"): every
//     phrase appears in the lesson its row cites (`L4`), each cited lesson is
//     inside the range the question names ("lessons 1–8"), and each drill
//     cites at least three different lessons.
//   - Reference pages (reference/*.md): every **bold** segment, and every
//     cell in a column headed with the language's name, appears somewhere in
//     the lessons. `__Underscore bold__` is not checked: it's how a reference
//     page bolds an English word.
//
// "Appears" means as whole words, after normalise() on both sides, in the
// lesson text with its `## Dialogue` sections taken out, so a dialogue can't
// vouch for itself. The one exception is a declared swap: a line that swaps in
// a name, number or noun the lessons teach, listed in accuracy.json with its
// source.
//
// It replaces the one-off scripts that checked the first dialogues and drills
// by hand, with the same normalisation and the same corpus. Plain JavaScript
// and no dependencies, because CI has Node and nothing else.

import { findTables } from '../../src/lib/glossary.js'
import { stripInline } from '../../src/lib/inline.js'

export const ACCURACY_FILE = 'accuracy.json'
export const MIXED_REVIEW = 'Mixed Review'
export const MIN_DRILL_LESSONS = 3

/**
 * Text as the check compares it: `*` dropped, ’ folded to ', lower case,
 * punctuation other than ' and - turned into spaces, whitespace collapsed,
 * and one space at each end, so `corpus.includes(normalise(x))` is a
 * whole-word match.
 */
export function normalise(text) {
  const s = String(text ?? '')
    .replace(/\*/g, '')
    .replace(/’/g, "'")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}_\s'-]/gu, ' ')
  return ` ${s.replace(/\s+/g, ' ').trim()} `
}

const isBlank = (text) => normalise(text).trim() === ''

/** A cell's sentences, split after . ! or ?, bold markers off. */
export function sentences(text) {
  return String(text ?? '')
    .replace(/\*\*/g, '')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => !isBlank(s))
}

const FENCE = /^\s*(```|~~~)/

/**
 * The `## Dialogue` sections of a lesson, as 1-based line ranges: `start` is
 * the heading, `end` the next `#` or `##` heading (or one past the last line).
 */
export function dialogueSections(markdown) {
  const lines = String(markdown ?? '').split('\n')
  const out = []
  let open = null
  let inFence = false
  lines.forEach((line, i) => {
    if (FENCE.test(line)) {
      inFence = !inFence
      return
    }
    if (inFence) return
    const h = line.match(/^(#{1,2})\s+(.+?)\s*#*\s*$/)
    if (!h) return
    if (open) {
      open.end = i + 1
      out.push(open)
      open = null
    }
    if (h[1] === '##' && /^dialogue\b/i.test(stripInline(h[2]).trim())) {
      open = { start: i + 1, end: lines.length + 1 }
    }
  })
  if (open) out.push(open)
  return out
}

/** A lesson's text without its `## Dialogue` sections. */
export function stripDialogue(markdown) {
  const ranges = dialogueSections(markdown)
  return String(markdown ?? '')
    .split('\n')
    .filter((_, i) => !ranges.some((r) => i + 1 >= r.start && i + 1 < r.end))
    .join('\n')
}

const plainCell = (cell) => stripInline(String(cell ?? '')).trim().replace(/\s+/g, ' ').toLowerCase()

/** Indexes of the header cells that read as one of `names` (lower case). */
function columnsNamed(header, names) {
  const out = []
  header.forEach((h, i) => {
    if (names.includes(plainCell(h))) out.push(i)
  })
  return out
}

// The 1-based line of interview.json that holds this item's answer (or its
// question), so an error can point at it. 0 if it can't be found.
function lineOf(raw, item) {
  for (const field of [item?.a, item?.q]) {
    if (typeof field !== 'string') continue
    const at = String(raw ?? '').indexOf(JSON.stringify(field))
    if (at >= 0) return raw.slice(0, at).split('\n').length
  }
  return 0
}

/**
 * Read accuracy.json: `{ "swaps": { "<line as written>": "<its source>" } }`.
 * Returns { swaps, problems }, where problems are messages about the file.
 */
export function readAccuracyConfig(config) {
  const shape = 'it should look like { "swaps": { "<the line as written>": "<its source: the lesson and the line it changes>" } }'
  if (!config || typeof config !== 'object' || Array.isArray(config)) {
    return { swaps: {}, problems: [`must be a JSON object; ${shape}`] }
  }
  const problems = []
  for (const key of Object.keys(config)) {
    if (key !== 'swaps') problems.push(`unknown field "${key}"; the only field is "swaps" (${shape})`)
  }
  const swaps = {}
  const given = config.swaps ?? {}
  if (!given || typeof given !== 'object' || Array.isArray(given)) {
    problems.push(`\`swaps\` must be an object; ${shape}`)
    return { swaps, problems }
  }
  for (const [line, source] of Object.entries(given)) {
    if (isBlank(line)) problems.push('a swap has an empty line')
    else if (typeof source !== 'string' || !source.trim()) {
      problems.push(`the swap "${line}" needs its source: the lesson and the original line it changes`)
    } else swaps[line] = source
  }
  return { swaps, problems }
}

/**
 * Check one topic.
 *
 * @param topicId    the folder name, used in every location
 * @param languages  names a language column can carry: the topic's title and id
 * @param lessons    [{ file: 'NN-slug.md', markdown }]
 * @param interview  { items, raw } from interview.json, or null
 * @param references [{ file, markdown }] from reference/
 * @param swaps      { "<line>": "<source>" } from accuracy.json
 * @returns { problems: [{ where, msg }], warnings: [{ where, msg }], stats }
 */
export function checkAccuracy({ topicId, languages = [], lessons = [], interview = null, references = [], swaps = {} }) {
  const langs = languages.map((l) => String(l).trim().toLowerCase()).filter(Boolean)
  const language = String(languages[0] ?? topicId)
  const configFile = `${topicId}/${ACCURACY_FILE}`
  const problems = []
  const warnings = []
  const problem = (where, msg) => problems.push({ where, msg })
  const stats = { sentences: 0, drills: 0, drillPhrases: 0, refPages: references.length, refSegments: 0, swapsUsed: 0 }

  const declared = new Map(Object.entries(swaps).map(([line, source]) => [normalise(line), { line, source, used: 0 }]))
  const swapHint = `or, if it swaps in a name, number or noun a lesson teaches, declare it with its source in ${configFile}`

  // Found in `corpus`, or a declared swap.
  const sourced = (text, corpus) => {
    const key = normalise(text)
    if (corpus.includes(key)) return true
    const swap = declared.get(key)
    if (swap) swap.used++
    return Boolean(swap)
  }

  const ordered = lessons
    .map((l) => ({ ...l, n: parseInt(l.file, 10), text: normalise(stripDialogue(l.markdown)) }))
    .sort((a, b) => a.n - b.n)
  const own = new Map(ordered.map((l) => [l.n, l.text]))
  const upTo = (n) => ordered.filter((l) => l.n <= n).map((l) => l.text).join('')
  const everything = ordered.map((l) => l.text).join('')

  // ---- Dialogues: each sentence is in this lesson or an earlier one ----
  for (const lesson of ordered) {
    const sections = dialogueSections(lesson.markdown)
    if (!sections.length) continue
    const file = `${topicId}/lessons/${lesson.file}`
    const at = (line) => `${file}:${line} (lesson ${lesson.n}, Dialogue)`
    const tables = findTables(lesson.markdown)
    const corpus = upTo(lesson.n)
    for (const sec of sections) {
      const inSection = tables
        .filter((t) => t.line > sec.start && t.line < sec.end)
        .map((t) => ({ t, cols: columnsNamed(t.header, langs) }))
        .filter((x) => x.cols.length)
      if (!inSection.length) {
        problem(
          at(sec.start),
          `no table with a "${language}" column, so its lines can't be checked. Write the conversation as a | Speaker | ${language} | English | table.`,
        )
        continue
      }
      for (const { t, cols } of inSection) {
        t.rows.forEach((row, r) => {
          for (const c of cols) {
            for (const s of sentences(row[c])) {
              stats.sentences++
              if (sourced(s, corpus)) continue
              problem(
                at(t.rowLines[r]),
                `"${s}" isn't in lesson ${lesson.n} or an earlier one (Dialogue sections don't count). Use a line a lesson teaches word for word, ${swapHint}.`,
              )
            }
          }
        })
      }
    }
  }

  // ---- Mixed Review drills: each phrase is in the lesson it cites ----
  const items = Array.isArray(interview?.items) ? interview.items : []
  items.forEach((item, index) => {
    if (item?.category !== MIXED_REVIEW) return
    stats.drills++
    const line = lineOf(interview.raw, item)
    const range = String(item.q ?? '').match(/\blessons?\s+(\d+)\s*[–—-]\s*(\d+)/i)
    const lo = range ? Number(range[1]) : null
    const hi = range ? Number(range[2]) : null
    const label = range ? `lessons ${lo}–${hi}` : `item ${index}`
    const at = (extra) =>
      `${topicId}/interview.json${line ? `:${line}` : ''} (Mixed Review, ${label}${extra ? `, ${extra}` : ''})`
    if (!range) {
      problem(
        at(),
        'the question doesn\'t say which lessons it mixes. Start it the way the others do ("Mixed review, lessons 1–8: …") so the check knows which lessons it may cite.',
      )
    }
    const tables = findTables(String(item.a ?? ''))
      .map((t) => ({ t, il: columnsNamed(t.header, langs)[0], ls: columnsNamed(t.header, ['lesson'])[0] }))
      .filter((x) => x.il !== undefined && x.ls !== undefined)
    if (!tables.length) {
      problem(
        at(),
        `no answer table with "${language}" and "Lesson" columns. Use | Step | ${language} | English | Lesson |, with one lesson such as L4 in each row.`,
      )
      return
    }
    const cited = new Set()
    for (const { t, il, ls } of tables) {
      for (const row of t.rows) {
        const step = stripInline(row[0] ?? '').trim()
        const where = at(`step "${step}"`)
        const cell = String(row[ls] ?? '').trim()
        const m = cell.match(/^L(\d+)$/)
        if (!m) {
          problem(where, `the Lesson cell "${cell}" should name one lesson, such as L4.`)
          continue
        }
        const n = Number(m[1])
        cited.add(n)
        if (!own.has(n)) {
          problem(where, `cites L${n}, but there's no lesson ${n}.`)
          continue
        }
        if (range && (n < lo || n > hi)) {
          problem(
            where,
            `cites L${n}, outside lessons ${lo}–${hi}, which this drill mixes. Cite a lesson in that range, or widen the range in the question.`,
          )
        }
        for (const s of sentences(row[il])) {
          stats.drillPhrases++
          if (sourced(s, own.get(n))) continue
          problem(
            where,
            `"${s}" isn't in lesson ${n} (Dialogue sections don't count). Cite the lesson that teaches it word for word, ${swapHint}.`,
          )
        }
      }
    }
    if (cited.size < MIN_DRILL_LESSONS) {
      const list = [...cited].sort((a, b) => a - b).map((n) => `L${n}`).join(', ')
      problem(
        at(),
        `cites ${cited.size ? `only ${list}` : 'no lessons'}; a Mixed Review drill mixes at least ${MIN_DRILL_LESSONS} different lessons.`,
      )
    }
  })

  // ---- Reference pages: bold and language-column text is in the lessons ----
  // A segment that isn't found whole may still be alternatives or a pattern
  // ("**ako** / **-ak**", "ubing → ubbing", two sentences): then every piece
  // has to be found on its own.
  const PIECES = /(?<=[.!?])\s+|\s*(?:\/|→|->|;)\s*/
  const checkSegment = (where, text, kind) => {
    if (isBlank(text)) return
    stats.refSegments++
    if (sourced(text, everything)) return
    const pieces = text.replace(/\*\*/g, '').split(PIECES).filter((p) => !isBlank(p))
    const missing = pieces.filter((p) => !sourced(p, everything))
    if (pieces.length > 1 && !missing.length) return
    const which = pieces.length > 1 ? ` (not found: ${missing.map((p) => `"${p.trim()}"`).join(', ')})` : ''
    if (kind === 'bold') {
      problem(
        where,
        `**${text}** isn't in any lesson${which} (Dialogue sections don't count). Quote the lesson's own wording, ${swapHint}. If it's English, bold it with underscores (__like this__) and the check skips it.`,
      )
    } else {
      problem(
        where,
        `the ${language} cell "${text}" isn't in any lesson${which} (Dialogue sections don't count). Quote the lesson's own wording, and keep English in another column.`,
      )
    }
  }
  for (const ref of references) {
    const file = `${topicId}/reference/${ref.file}`
    let inFence = false
    String(ref.markdown ?? '')
      .split('\n')
      .forEach((line, i) => {
        if (FENCE.test(line)) {
          inFence = !inFence
          return
        }
        if (inFence) return
        for (const m of line.replace(/`[^`]*`/g, '').matchAll(/\*\*(.+?)\*\*/g)) {
          checkSegment(`${file}:${i + 1}`, m[1], 'bold')
        }
      })
    // A language-column cell with bold in it was checked bold by bold above;
    // one without is checked whole.
    for (const t of findTables(ref.markdown)) {
      const cols = columnsNamed(t.header, langs)
      t.rows.forEach((row, r) => {
        for (const c of cols) {
          const cell = String(row[c] ?? '')
          if (!cell.includes('**')) checkSegment(`${file}:${t.rowLines[r]}`, cell, 'cell')
        }
      })
    }
  }

  for (const swap of declared.values()) {
    if (swap.used) stats.swapsUsed++
    else {
      warnings.push({
        where: configFile,
        msg: `the swap "${swap.line}" isn't used by any dialogue, drill or reference page; remove it so the allowlist only holds real swaps.`,
      })
    }
  }

  return { problems, warnings, stats }
}

/** One line for the validator's output. */
export function accuracySummary(topicId, { stats, problems }) {
  const s = stats
  return (
    `accuracy ${topicId}: ${s.sentences} dialogue sentences, ${s.drills} Mixed Review drills (${s.drillPhrases} phrases), ` +
    `${s.refSegments} reference-page segments on ${s.refPages} page${s.refPages === 1 ? '' : 's'}, ${s.swapsUsed} declared swaps; ` +
    `${problems.length} problem${problems.length === 1 ? '' : 's'}`
  )
}
