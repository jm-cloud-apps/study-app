// Content loader — discovers every topic under /content at build time.
//
// A topic is just a folder containing:
//   topic.json          metadata { id, title, emoji, blurb, order, accent? }
//   lessons/*.md        Markdown lessons (ordered by their NN- filename prefix)
//   flashcards.json     array of { q, a, hint?, tags?, lesson? }  (progress is keyed by q)
//   interview.json      array of { q, a, category?, tags? }  (mock interview Q&A,
//                       or exam practice tasks — see topic.json's interview* fields)
//   reference/*.md      optional reference pages (a grammar summary, say), each
//                       linked from the topic page and shown at /reference/:topic/:slug
//
// A language topic also gets a glossary, read out of its lessons' own word
// tables (src/lib/glossary.js); topic.json's `glossaryExclude` leaves words out.
//
// To add a subject, drop a new folder in /content — no app code changes needed.
// See content/CONTENT_GUIDE.md for the authoring contract.

import { buildGlossary } from '../lib/glossary.js'

const topicMetaFiles = import.meta.glob('../../content/*/topic.json', { eager: true })
const flashcardFiles = import.meta.glob('../../content/*/flashcards.json', { eager: true })
const interviewFiles = import.meta.glob('../../content/*/interview.json', { eager: true })
const lessonFiles = import.meta.glob('../../content/*/lessons/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
})
const referenceFiles = import.meta.glob('../../content/*/reference/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
})

// Pull the topic folder name out of a glob path: ../../content/<topic>/...
function topicIdFromPath(path) {
  const match = path.match(/content\/([^/]+)\//)
  return match ? match[1] : null
}

// Lessons are ordered by a leading number in the filename, e.g. 02-keys.md
function lessonOrderFromPath(path) {
  const file = path.split('/').pop() || ''
  const match = file.match(/^(\d+)/)
  return match ? parseInt(match[1], 10) : 999
}

// Derive a readable title from the first H1 in the Markdown, falling back to filename.
function titleFromMarkdown(md, fallback) {
  const h1 = md.match(/^#\s+(.+)$/m)
  if (h1) return h1[1].trim()
  return fallback
}

function lessonSlugFromPath(path) {
  const file = path.split('/').pop() || ''
  return file.replace(/\.md$/, '')
}

// Rough reading-time estimate (≈ 200 wpm), shown to set learner expectations.
function readingMinutes(md) {
  const words = md.trim().split(/\s+/).length
  return Math.max(1, Math.round(words / 200))
}

// Same normalisation the validator uses for its duplicate check, so trivial
// whitespace or capitalisation edits don't reset a card.
function normalizeQuestion(q) {
  return String(q ?? '').trim().replace(/\s+/g, ' ').toLowerCase()
}

// FNV-1a (32-bit), as base36: short, stable across builds, no dependencies.
function hashText(text) {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return (h >>> 0).toString(36)
}

function buildTopics() {
  const topics = {}

  // 1. Seed topics from their metadata files.
  for (const [path, mod] of Object.entries(topicMetaFiles)) {
    const id = topicIdFromPath(path)
    if (!id) continue
    const meta = mod.default || mod
    topics[id] = {
      id,
      title: meta.title || id,
      emoji: meta.emoji || '📘',
      blurb: meta.blurb || '',
      accent: meta.accent || '#6ea8fe',
      order: typeof meta.order === 'number' ? meta.order : 100,
      // Optional relabelling of the read-and-reveal segment. Defaults describe a
      // mock interview; an exam topic can call it "Practice tasks" instead.
      interviewTitle: meta.interviewTitle || 'Interview prep',
      interviewNoun: meta.interviewNoun || 'interview Q&A',
      interviewEmoji: meta.interviewEmoji || '🎤',
      interviewIntro: meta.interviewIntro || '',
      // Optional ids of sibling topics, shown as "Related topics" on the topic
      // page (Tagalog ↔ Ilocano, CKA prep ↔ Kubernetes). Unknown ids are dropped
      // at render time; the validator flags them.
      related: Array.isArray(meta.related) ? meta.related : [],
      // Optional headwords to keep out of the glossary: for a language topic,
      // words still waiting on a native speaker's check.
      glossaryExclude: Array.isArray(meta.glossaryExclude) ? meta.glossaryExclude.map(String) : [],
      lessons: [],
      reference: [],
      flashcards: [],
      interview: [],
    }
  }

  // 2. Attach lessons.
  for (const [path, md] of Object.entries(lessonFiles)) {
    const id = topicIdFromPath(path)
    if (!id || !topics[id]) continue
    const slug = lessonSlugFromPath(path)
    topics[id].lessons.push({
      slug,
      order: lessonOrderFromPath(path),
      title: titleFromMarkdown(md, slug),
      minutes: readingMinutes(md),
      markdown: md,
    })
  }

  // 2b. Attach reference pages. Same naming as lessons, except the NN- prefix
  // is optional: with one it sets the order, without one pages sort by title.
  for (const [path, md] of Object.entries(referenceFiles)) {
    const id = topicIdFromPath(path)
    if (!id || !topics[id]) continue
    const slug = lessonSlugFromPath(path)
    topics[id].reference.push({
      slug,
      order: lessonOrderFromPath(path),
      title: titleFromMarkdown(md, slug),
      minutes: readingMinutes(md),
      markdown: md,
    })
  }

  // 3. Attach flashcards.
  for (const [path, mod] of Object.entries(flashcardFiles)) {
    const id = topicIdFromPath(path)
    if (!id || !topics[id]) continue
    const used = new Set()
    const cards = (mod.default || mod || []).map((c, i) => {
      // Progress is keyed by the card's question, not its position, so adding or
      // reordering cards never moves progress onto a different card. The
      // validator rejects duplicate questions; the suffix is only a safety net.
      let cardId = `${id}:c:${hashText(normalizeQuestion(c.q))}`
      for (let n = 2; used.has(cardId); n++) cardId = `${id}:c:${hashText(normalizeQuestion(c.q))}-${n}`
      used.add(cardId)
      return {
        ...c,
        id: cardId,
        // The old positional id, used once to migrate saved progress.
        legacyId: `${id}:${i}`,
        topicId: id,
      }
    })
    topics[id].flashcards = cards
  }

  // 4. Attach interview questions (mock-interview Q&A — a read/reveal segment).
  for (const [path, mod] of Object.entries(interviewFiles)) {
    const id = topicIdFromPath(path)
    if (!id || !topics[id]) continue
    const questions = (mod.default || mod || []).map((q, i) => ({
      id: `${id}:iv:${i}`,
      topicId: id,
      category: q.category || 'General',
      ...q,
    }))
    topics[id].interview = questions
  }

  // 5. Sort lessons within each topic, then sort topics for display.
  const list = Object.values(topics)
  for (const t of list) {
    t.lessons.sort((a, b) => a.order - b.order)
    t.reference.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title))
  }
  list.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title))
  return list
}

export const TOPICS = buildTopics()

export function getTopic(id) {
  return TOPICS.find((t) => t.id === id) || null
}

export function getLesson(topicId, slug) {
  const topic = getTopic(topicId)
  if (!topic) return null
  const index = topic.lessons.findIndex((l) => l.slug === slug)
  if (index === -1) return null
  return {
    topic,
    lesson: topic.lessons[index],
    prev: topic.lessons[index - 1] || null,
    next: topic.lessons[index + 1] || null,
  }
}

export function getReference(topicId, slug) {
  const topic = getTopic(topicId)
  if (!topic) return null
  const page = topic.reference.find((p) => p.slug === slug)
  return page ? { topic, page } : null
}

// A topic's glossary, built the first time something asks for it (the topic
// page, to decide whether to link it) and kept: the lessons can't change
// while the app is running. Tech topics have no word tables and get none.
const glossaries = new Map()

export function getGlossary(topicId) {
  if (glossaries.has(topicId)) return glossaries.get(topicId)
  const topic = getTopic(topicId)
  const glossary = topic
    ? buildGlossary({
        lessons: topic.lessons,
        languages: [topic.title, topic.id],
        exclude: topic.glossaryExclude,
      })
    : { entries: [], excluded: 0 }
  glossaries.set(topicId, glossary)
  return glossary
}

// Every flashcard across every topic — used for "study everything" mode.
export const ALL_FLASHCARDS = TOPICS.flatMap((t) => t.flashcards)

// Every interview question across every topic — used for the all-topics drill.
export const ALL_INTERVIEW = TOPICS.flatMap((t) => t.interview)
