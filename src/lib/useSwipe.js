import { useCallback, useRef, useState } from 'react'

// Horizontal swipe for touch screens, built on pointer events.
//
// The element using it should carry `touch-action: pan-y pinch-zoom`
// (Tailwind: `touch-pan-y`), which hands vertical panning and zoom to the
// browser and horizontal movement to us. That is what keeps a swipe from
// fighting the page scroll: if the browser starts scrolling it sends
// `pointercancel` and we drop the gesture.
//
// Mouse and pen are ignored — on a desktop a drag across the card is usually
// someone selecting text, and the arrows and ← / → keys are right there.
//
// A gesture only counts once it has moved past a small slop AND mostly
// sideways, so a tap (to flip the card) or a slightly diagonal scroll never
// turns into "next card". `consumeSwipe()` lets the element's click handler
// ignore the click some browsers still fire at the end of a swipe.

const SLOP = 10 // px before we decide which way the finger is going
const THRESHOLD = 60 // px of sideways travel that commits a swipe

export function useSwipe({ onSwipeLeft, onSwipeRight, threshold = THRESHOLD }) {
  const gesture = useRef(null)
  const swiped = useRef(false)
  const [offset, setOffset] = useState(0)

  const reset = useCallback(() => {
    gesture.current = null
    setOffset(0)
  }, [])

  const onPointerDown = useCallback((e) => {
    swiped.current = false
    if (e.pointerType !== 'touch' || !e.isPrimary) return
    gesture.current = { id: e.pointerId, x: e.clientX, y: e.clientY, sideways: null }
  }, [])

  const onPointerMove = useCallback((e) => {
    const g = gesture.current
    if (!g || e.pointerId !== g.id) return
    const dx = e.clientX - g.x
    const dy = e.clientY - g.y
    if (g.sideways === null) {
      if (Math.abs(dx) < SLOP && Math.abs(dy) < SLOP) return
      g.sideways = Math.abs(dx) > Math.abs(dy) * 1.2
    }
    if (g.sideways) setOffset(dx)
  }, [])

  const onPointerUp = useCallback(
    (e) => {
      const g = gesture.current
      if (!g || e.pointerId !== g.id) return
      const dx = e.clientX - g.x
      reset()
      if (!g.sideways || Math.abs(dx) < threshold) return
      swiped.current = true
      if (dx < 0) onSwipeLeft?.()
      else onSwipeRight?.()
    },
    [onSwipeLeft, onSwipeRight, threshold, reset],
  )

  // True once, right after a swipe: the click that may follow it isn't a tap.
  const consumeSwipe = useCallback(() => {
    const was = swiped.current
    swiped.current = false
    return was
  }, [])

  return {
    offset,
    dragging: offset !== 0,
    consumeSwipe,
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: reset },
  }
}
