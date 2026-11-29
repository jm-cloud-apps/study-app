import { useEffect, useState } from 'react'

// Is a `sticky bottom` bar currently pinned to the bottom of the screen, or
// sitting in its normal place in the page? A pinned bar needs an edge so the
// content scrolling under it doesn't just vanish; an unpinned one shouldn't
// draw a line across the middle of the page.
//
// The element sits at `bottom: -1px`, so while pinned exactly one pixel of it
// is off screen and the observer reports it as not quite fully visible.
// Returns a callback ref, so a bar that unmounts and comes back is observed
// again.
export function useStuckToBottom() {
  const [el, setEl] = useState(null)
  const [stuck, setStuck] = useState(false)
  useEffect(() => {
    if (!el || typeof IntersectionObserver !== 'function') return undefined
    const io = new IntersectionObserver(
      ([entry]) => {
        setStuck(entry.intersectionRatio < 1 && entry.boundingClientRect.bottom > window.innerHeight - 2)
      },
      { threshold: [1] },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [el])
  return [setEl, stuck]
}
