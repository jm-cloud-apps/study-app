// "Lessons 1–N": review a deck only up to the lesson you've reached.
//
// A card can carry a `lesson` number, the lesson that teaches it (see
// content/CONTENT_GUIDE.md). When every card in a topic's deck has one, the
// flashcards setup page offers a range, and the range narrows the deck before
// anything else does: the Focus chips, the counts, the tricky cards and the
// session itself all see only lessons 1–N.
//
// The choice is remembered per topic, on this device only, under its own key.
// It's a study preference, not progress, so it stays out of
// studyforge.progress.v1 and the snapshot the progress API syncs.

import { useCallback, useState } from 'react'
import { getRecentLesson } from './recent.js'

const KEY = 'studyforge.lessonRange.v1'

function readAll() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '{}')
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {}
  } catch {
    return {}
  }
}

/** The saved upper lesson for a topic, or `max` (every lesson) if none is saved. */
export function readLessonRange(topicId, max) {
  const n = readAll()[topicId]
  return Number.isInteger(n) && n >= 1 && n < max ? n : max
}

// "All lessons" is stored as no entry rather than as 14, so a lesson added to
// the topic later is included instead of quietly left out.
function saveLessonRange(topicId, upTo, max) {
  try {
    const all = readAll()
    if (upTo >= max) delete all[topicId]
    else all[topicId] = upTo
    if (Object.keys(all).length) localStorage.setItem(KEY, JSON.stringify(all))
    else localStorage.removeItem(KEY)
  } catch {
    /* private mode or storage full: the range still applies until you leave */
  }
}

/** True when every card names one of the topic's lessons, so a range means something. */
export function hasLessonField(cards, max) {
  return (
    max > 1 &&
    cards.length > 0 &&
    cards.every((c) => Number.isInteger(c.lesson) && c.lesson >= 1 && c.lesson <= max)
  )
}

/** Cards from lessons 1..upTo. */
export function filterByLesson(cards, upTo) {
  return cards.filter((c) => c.lesson <= upTo)
}

/**
 * The lesson number Home's "Pick up where you left off" card points at, if
 * that's a lesson in this topic: the last lesson opened on this device.
 */
export function whereYouAre(topic) {
  const recent = getRecentLesson()
  if (!topic || !recent || recent.topicId !== topic.id) return null
  const index = topic.lessons.findIndex((l) => l.slug === recent.slug)
  return index === -1 ? null : index + 1
}

/**
 * The range for a topic's deck. `available` is false for a topic whose cards
 * don't all carry `lesson`, and for the all-topics deck (no topic); then
 * `upTo` is simply the last lesson and nothing is filtered.
 */
export function useLessonRange(topic, deck) {
  const id = topic?.id ?? null
  const max = topic ? topic.lessons.length : 0
  const available = Boolean(topic) && hasLessonField(deck, max)
  // Keyed by topic, so moving to another deck reads that deck's saved range
  // on the same render instead of showing the last deck's for a frame.
  const [picked, setPicked] = useState(() => ({ id, upTo: available ? readLessonRange(id, max) : max }))
  let upTo = max
  if (available) upTo = picked.id === id ? Math.min(picked.upTo, max) : readLessonRange(id, max)
  const choose = useCallback(
    (n) => {
      const next = Math.max(1, Math.min(max, Math.round(Number(n)) || max))
      saveLessonRange(id, next, max)
      setPicked({ id, upTo: next })
    },
    [id, max],
  )
  return { available, upTo, max, narrowed: available && upTo < max, choose }
}
