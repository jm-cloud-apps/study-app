import { useEffect, useRef } from 'react'

// A hairline across the very top of the window that fills as you read
// `targetRef` — the lesson body, not the whole page, so it reaches the end
// when the lesson does rather than when the footer does.
//
// It writes the bar's transform directly instead of keeping progress in React
// state: a state update on every scroll frame would re-render (and re-parse)
// the lesson Markdown sixty times a second.
export default function ReadingProgress({ targetRef, resetKey }) {
  const barRef = useRef(null)

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const el = targetRef.current
      const bar = barRef.current
      if (!el || !bar) return
      const rect = el.getBoundingClientRect()
      const travel = rect.height - window.innerHeight
      const p = travel <= 0 ? 1 : Math.min(1, Math.max(0, -rect.top / travel))
      bar.style.transform = `scaleX(${p})`
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(schedule) : null
    if (ro && targetRef.current) ro.observe(targetRef.current)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      ro?.disconnect()
      if (frame) cancelAnimationFrame(frame)
    }
  }, [targetRef, resetKey])

  // z-30: above the sticky header (z-20), below dialogs (z-50).
  return (
    <div
      ref={barRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-30 h-[3px] origin-left bg-brand print:hidden"
      style={{ transform: 'scaleX(0)' }}
    />
  )
}
