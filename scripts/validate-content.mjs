#!/usr/bin/env node
// StudyForge content validator.
//
// Checks every topic under content/ against the contract in
// content/CONTENT_GUIDE.md — the things that silently drop content from the UI
// or quietly degrade a lesson, which no amount of eyeballing catches reliably.
//
//   npm run validate:content
//   node scripts/validate-content.mjs <content-dir>   (another copy, as the tests do)
//
// A topic with an accuracy.json also gets the accuracy check in
// scripts/lib/accuracy.mjs: its dialogues, Mixed Review drills and reference
// pages may only use lines the lessons teach (CONTENT_GUIDE section 7).
//
// Exit code 0 = all good (warnings may still print), 1 = at least one error.
// Errors break the contract; warnings are quality nudges you may accept.

import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs'
import { join, dirname, basename, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
// The app's own glossary parser, so the counts printed here are the ones the
// glossary page shows.
import { buildGlossary } from '../src/lib/glossary.js'
import { ACCURACY_FILE, accuracySummary, checkAccuracy, readAccuracyConfig } from './lib/accuracy.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const CONTENT = process.argv[2] ? resolve(process.argv[2]) : join(ROOT, 'content')

const errors = []
const warnings = []
const err = (where, msg) => errors.push(`${where}: ${msg}`)
const warn = (where, msg) => warnings.push(`${where}: ${msg}`)

const isDir = (p) => existsSync(p) && statSync(p).isDirectory()

/** Parse JSON, reporting a readable error instead of throwing. */
function readJson(path, where) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'))
  } catch (e) {
    err(where, `invalid JSON — ${e.message}`)
    return null
  }
}

/**
 * Count H1 headings, ignoring fenced code blocks — a `# comment` inside a
 * ```bash block is not a heading, and naive counting flags it as one.
 */
function countH1(markdown) {
  let inFence = false
  let count = 0
  for (const line of markdown.split('\n')) {
    if (line.startsWith('```')) {
      inFence = !inFence
      continue
    }
    if (!inFence && /^# \S/.test(line)) count++
  }
  return count
}

/**
 * Fenced code blocks must be balanced — an unclosed fence swallows the rest of
 * the lesson. We deliberately do NOT require a language tag: untagged fences are
 * used throughout for ASCII diagrams, where highlighting would be wrong.
 */
function checkFences(markdown, where) {
  const fences = markdown.split('\n').filter((l) => l.startsWith('```'))
  if (fences.length % 2 !== 0) {
    err(where, 'unbalanced code fence (odd number of ``` lines)')
  }
}

function validateLesson(topicId, file, path) {
  const where = `${topicId}/lessons/${file}`
  const md = readFileSync(path, 'utf8')

  if (!/^\d{2,}-[a-z0-9-]+\.md$/.test(file)) {
    err(where, 'filename must be NN-kebab-slug.md (the NN prefix sets lesson order)')
  }

  const h1 = countH1(md)
  if (h1 === 0) err(where, 'no `# H1` title — the first H1 becomes the lesson title')
  else if (h1 > 1) err(where, `${h1} H1 headings — there must be exactly one`)

  if (!md.includes('## Check yourself')) warn(where, 'missing a `## Check yourself` section')
  if (!md.includes('## Key takeaways')) warn(where, 'missing a `## Key takeaways` section')

  checkFences(md, where)

  const words = md.split(/\s+/).filter(Boolean).length
  if (words < 300) warn(where, `only ${words} words — lessons should teach a real concept`)

  return { words, order: parseInt(file, 10) }
}

// content/<topic>/reference/*.md: pages linked from the topic page (a grammar
// summary, say). Same rules as a lesson, except the NN- order prefix is
// optional and no lesson sections are expected.
function validateReference(topicId, file, path) {
  const where = `${topicId}/reference/${file}`
  const md = readFileSync(path, 'utf8')
  if (!/^(\d{2,}-)?[a-z0-9]+(-[a-z0-9]+)*\.md$/.test(file)) {
    err(where, 'filename must be kebab-slug.md (optionally NN-kebab-slug.md to set the order)')
  }
  const h1 = countH1(md)
  if (h1 === 0) err(where, 'no `# H1` title — the first H1 becomes the page title and its link on the topic page')
  else if (h1 > 1) err(where, `${h1} H1 headings — there must be exactly one`)
  checkFences(md, where)
}

function validateCards(topicId, path, lessonCount) {
  const where = `${topicId}/flashcards.json`
  const cards = readJson(path, where)
  if (cards === null) return 0
  if (!Array.isArray(cards)) {
    err(where, 'must be a JSON array of card objects')
    return 0
  }

  const seen = new Map()
  let withLesson = 0
  cards.forEach((c, i) => {
    const at = `${where}[${i}]`
    if (typeof c?.q !== 'string' || !c.q.trim()) err(at, 'missing a non-empty `q`')
    if (typeof c?.a !== 'string' || !c.a.trim()) err(at, 'missing a non-empty `a`')
    if (c?.tags && !Array.isArray(c.tags)) err(at, '`tags` must be an array')
    // `lesson` is the lesson that teaches the card. It powers the deck's
    // "Lessons 1–N" range, so it has to name a lesson the topic has.
    if (c && c.lesson !== undefined) {
      withLesson++
      if (!Number.isInteger(c.lesson) || c.lesson < 1 || c.lesson > lessonCount) {
        err(at, `\`lesson\` must be a whole number from 1 to ${lessonCount} (the topic's lesson count), not ${JSON.stringify(c.lesson)}`)
      }
    }
    if (typeof c?.q === 'string') {
      // Progress is keyed by the question text (see src/content/loadContent.js),
      // so two cards with the same question would share one progress record.
      const key = c.q.trim().replace(/\s+/g, ' ').toLowerCase()
      if (seen.has(key)) err(at, `duplicate question (also at index ${seen.get(key)}); progress is keyed by the question, so each must be unique`)
      else seen.set(key, i)
    }
  })
  // The range picker only appears when every card has a lesson, so a deck
  // that's half done quietly loses it. Not an error: the cards still work.
  if (withLesson > 0 && withLesson < cards.length) {
    warn(where, `${withLesson} of ${cards.length} cards have \`lesson\`; the "Lessons 1–N" range only appears once every card has one`)
  }
  return cards.length
}

function validateInterview(topicId, path) {
  const where = `${topicId}/interview.json`
  const qs = readJson(path, where)
  if (qs === null) return 0
  if (!Array.isArray(qs)) {
    err(where, 'must be a JSON array of question objects')
    return 0
  }
  qs.forEach((x, i) => {
    const at = `${where}[${i}]`
    if (typeof x?.q !== 'string' || !x.q.trim()) err(at, 'missing a non-empty `q`')
    if (typeof x?.a !== 'string' || !x.a.trim()) err(at, 'missing a non-empty `a`')
    if (!x?.category) warn(at, 'no `category` — it will fall back to "General"')
  })
  return qs.length
}

function validateTopic(topicId) {
  const dir = join(CONTENT, topicId)

  const topicPath = join(dir, 'topic.json')
  if (!existsSync(topicPath)) {
    err(topicId, 'no topic.json — the folder will not be discovered as a topic')
    return null
  }
  const meta = readJson(topicPath, `${topicId}/topic.json`)
  if (meta) {
    if (meta.id !== topicId) {
      err(`${topicId}/topic.json`, `id "${meta.id}" must equal the folder name "${topicId}"`)
    }
    if (!meta.title) err(`${topicId}/topic.json`, 'missing `title`')
    if (!meta.blurb) warn(`${topicId}/topic.json`, 'missing `blurb` (shown on the topic card)')
    if (meta.accent && !/^#[0-9a-fA-F]{3,8}$/.test(meta.accent)) {
      err(`${topicId}/topic.json`, `accent "${meta.accent}" is not a hex color`)
    }
    if (meta.glossaryExclude !== undefined) {
      const where = `${topicId}/topic.json`
      if (!Array.isArray(meta.glossaryExclude)) {
        err(where, '`glossaryExclude` must be an array of words to leave out of the glossary')
      } else {
        const seenEx = new Set()
        meta.glossaryExclude.forEach((w, i) => {
          if (typeof w !== 'string' || !w.trim()) {
            err(where, `\`glossaryExclude[${i}]\` must be a non-empty string`)
            return
          }
          const key = w.trim().toLowerCase()
          if (seenEx.has(key)) warn(where, `\`glossaryExclude\` lists "${w}" twice`)
          seenEx.add(key)
        })
      }
    }
    if (meta.related !== undefined) {
      if (!Array.isArray(meta.related)) {
        err(`${topicId}/topic.json`, '`related` must be an array of topic ids')
      } else {
        for (const r of meta.related) {
          if (r === topicId) err(`${topicId}/topic.json`, '`related` lists the topic itself')
          else if (!existsSync(join(CONTENT, String(r), 'topic.json'))) {
            err(`${topicId}/topic.json`, `related topic "${r}" does not exist`)
          }
        }
      }
    }
  }

  const lessonsDir = join(dir, 'lessons')
  if (!isDir(lessonsDir)) {
    err(topicId, 'no lessons/ directory')
    return null
  }
  const files = readdirSync(lessonsDir)
    .filter((f) => f.endsWith('.md'))
    .sort()
  if (files.length === 0) err(topicId, 'lessons/ contains no .md files')

  const orders = new Map()
  let words = 0
  const lessons = []
  for (const f of files) {
    const res = validateLesson(topicId, f, join(lessonsDir, f))
    if (!res) continue
    const md = readFileSync(join(lessonsDir, f), 'utf8')
    lessons.push({ file: f, slug: f.replace(/\.md$/, ''), title: (md.match(/^#\s+(.+)$/m) || [])[1] || f, markdown: md })
    words += res.words
    if (Number.isInteger(res.order)) {
      if (orders.has(res.order)) {
        err(`${topicId}/lessons`, `duplicate order prefix ${res.order}: ${orders.get(res.order)} and ${f}`)
      } else orders.set(res.order, f)
    }
  }

  const cardsPath = join(dir, 'flashcards.json')
  const cards = existsSync(cardsPath) ? validateCards(topicId, cardsPath, files.length) : 0
  if (!existsSync(cardsPath)) warn(topicId, 'no flashcards.json — the topic has no deck')

  const interviewPath = join(dir, 'interview.json')
  const interview = existsSync(interviewPath) ? validateInterview(topicId, interviewPath) : 0

  const refDir = join(dir, 'reference')
  const refs = isDir(refDir) ? readdirSync(refDir).filter((f) => f.endsWith('.md')).sort() : []
  for (const f of refs) validateReference(topicId, f, join(refDir, f))

  // Lessons sort by their NN prefix in the app; with two-digit prefixes that
  // is the same as sorting the filenames, which `files` already is.
  const exclude = Array.isArray(meta?.glossaryExclude) ? meta.glossaryExclude.filter((w) => typeof w === 'string') : []
  const glossary = buildGlossary({ lessons, languages: [meta?.title, topicId].filter(Boolean), exclude }).entries.length

  const accuracy = checkTopicAccuracy(topicId, dir, meta, lessons, refDir, refs)

  return { topicId, lessons: files.length, cards, interview, words, glossary, refs: refs.length, accuracy }
}

// Opt-in: only a topic with an accuracy.json is checked, so the tech topics
// (and Tagalog, until it adds one) are untouched.
function checkTopicAccuracy(topicId, dir, meta, lessons, refDir, refs) {
  const path = join(dir, ACCURACY_FILE)
  if (!existsSync(path)) return null
  const where = `${topicId}/${ACCURACY_FILE}`
  const config = readJson(path, where)
  if (config === null) return null
  const { swaps, problems } = readAccuracyConfig(config)
  for (const p of problems) err(where, p)

  const interviewPath = join(dir, 'interview.json')
  let interview = null
  if (existsSync(interviewPath)) {
    const raw = readFileSync(interviewPath, 'utf8')
    try {
      const items = JSON.parse(raw)
      if (Array.isArray(items)) interview = { items, raw }
    } catch {
      // validateInterview has already reported it.
    }
  }
  const result = checkAccuracy({
    topicId,
    languages: [meta?.title, topicId].filter(Boolean),
    lessons: lessons.map(({ file, markdown }) => ({ file, markdown })),
    interview,
    references: refs.map((f) => ({ file: f, markdown: readFileSync(join(refDir, f), 'utf8') })),
    swaps,
  })
  for (const p of result.problems) err(p.where, p.msg)
  for (const w of result.warnings) warn(w.where, w.msg)
  return result
}

// ---- Run ----
if (!isDir(CONTENT)) {
  console.error('No content/ directory found.')
  process.exit(1)
}

const topicIds = readdirSync(CONTENT)
  .filter((f) => isDir(join(CONTENT, f)))
  .sort()

const rows = topicIds.map(validateTopic).filter(Boolean)

console.log(`\nStudyForge content check — ${rows.length} topics\n`)
console.log(
  `  ${'topic'.padEnd(16)} ${'lessons'.padStart(7)} ${'cards'.padStart(6)} ${'interview'.padStart(9)} ${'words'.padStart(7)}` +
    ` ${'glossary'.padStart(8)} ${'refs'.padStart(4)}`,
)
for (const r of rows) {
  console.log(
    `  ${r.topicId.padEnd(16)} ${String(r.lessons).padStart(7)} ${String(r.cards).padStart(6)} ` +
      `${String(r.interview || '-').padStart(9)} ${String(r.words).padStart(7)} ` +
      `${String(r.glossary || '-').padStart(8)} ${String(r.refs || '-').padStart(4)}`,
  )
}

const totals = rows.reduce(
  (a, r) => ({ lessons: a.lessons + r.lessons, cards: a.cards + r.cards, interview: a.interview + r.interview }),
  { lessons: 0, cards: 0, interview: 0 },
)
console.log(
  `\n  totals: ${totals.lessons} lessons · ${totals.cards} flashcards · ${totals.interview} interview questions\n`,
)

const checked = rows.filter((r) => r.accuracy)
for (const r of checked) console.log(`  ${accuracySummary(r.topicId, r.accuracy)}`)
if (checked.length) console.log('')

if (warnings.length) {
  console.log(`⚠️  ${warnings.length} warning(s):`)
  for (const w of warnings) console.log(`   - ${w}`)
  console.log('')
}

if (errors.length) {
  console.log(`❌ ${errors.length} error(s):`)
  for (const e of errors) console.log(`   - ${e}`)
  console.log('\nThese break the content contract — the app may silently drop content.\n')
  process.exit(1)
}

console.log('✅ All topics satisfy the content contract.\n')
