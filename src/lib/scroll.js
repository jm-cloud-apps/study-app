// In-page jumps that work under HashRouter.
//
// The router owns the URL's hash (`#/topic/x/lesson/y`), so a classic
// `<a href="#section">` would navigate to a route called "section" instead of
// scrolling. Contents lists and section chips scroll with JS instead, and
// leave the URL alone.

// How much of the top of the viewport a sticky/fixed header is covering right
// now. Measured rather than hardcoded: the header is taller on a phone, and
// it is the app shell's to change.
export function stickyTopOffset() {
  const header = document.querySelector('header')
  if (!header) return 0
  const { position } = getComputedStyle(header)
  if (position !== 'sticky' && position !== 'fixed') return 0
  const rect = header.getBoundingClientRect()
  return rect.top <= 1 && rect.bottom > 0 ? rect.bottom : 0
}

function prefersReducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

// Scroll so `el` sits just below the sticky header, then move keyboard focus
// to it so Tab carries on from the section you jumped to.
export function scrollToElement(el, { gap = 16 } = {}) {
  if (!el) return
  const top = el.getBoundingClientRect().top + window.scrollY - stickyTopOffset() - gap
  window.scrollTo({ top: Math.max(0, top), behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1')
  el.focus({ preventScroll: true })
}

// "Key takeaways" -> "key-takeaways". Keeps letters from any script, so an
// Ilocano or Tagalog heading still gets a readable id.
export function slugify(text) {
  return (
    String(text || '')
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^\p{L}\p{N}]+/gu, '-')
      .replace(/^-+|-+$/g, '') || 'section'
  )
}
