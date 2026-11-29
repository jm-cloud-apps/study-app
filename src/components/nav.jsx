// The app's three destinations, shared by the desktop header and the phone tab
// bar so the two can never disagree about what a section is called or which
// one you're in.
//
// "Practice", not "Interview": the same segment is a mock interview for a tech
// topic but speaking drills for a language, and a language learner reading
// "Interview" in the nav reasonably assumes it isn't for them. Routes stay
// /interview so old links and bookmarks keep working.
//
// Home stays lit on a topic, lesson, review sheet, glossary or reference page:
// you got there from Home, and a tab bar where nothing is active reads as
// "you're lost".

export const NAV = [
  {
    to: '/',
    label: 'Home',
    icon: 'home',
    match: (p) => p === '/' || /^\/(topic|review|glossary|reference)\//.test(p),
  },
  { to: '/flashcards', label: 'Flashcards', icon: 'cards', match: (p) => p.startsWith('/flashcards') },
  { to: '/interview', label: 'Practice', icon: 'practice', match: (p) => p.startsWith('/interview') },
]

// Line icons drawn in `currentColor`, so they follow the theme and the active
// state like text does — an emoji can't be tinted, which makes "which tab am
// I on?" hard to read at a glance.
const PATHS = {
  home: (
    <>
      <path d="M3.5 10.2 12 3.5l8.5 6.7V19a1.5 1.5 0 0 1-1.5 1.5h-4v-6h-6v6H5A1.5 1.5 0 0 1 3.5 19z" />
    </>
  ),
  cards: (
    <>
      <rect x="3.5" y="7.5" width="13" height="13" rx="2" />
      <path d="M7.5 4.5H18a2.5 2.5 0 0 1 2.5 2.5v10.5" />
    </>
  ),
  practice: (
    <>
      <path d="M5 4.5h14A1.5 1.5 0 0 1 20.5 6v9a1.5 1.5 0 0 1-1.5 1.5h-9l-4.5 4v-4H5A1.5 1.5 0 0 1 3.5 15V6A1.5 1.5 0 0 1 5 4.5z" />
      <path d="M8 9.5h8M8 12.5h5" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m20 20-4.2-4.2" />
    </>
  ),
}

export function NavIcon({ name, className = 'h-6 w-6' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {PATHS[name]}
    </svg>
  )
}

// One focus ring for every control in the chrome: visible on keyboard focus,
// silent on a tap.
export const RING = 'outline-none focus-visible:ring-2 focus-visible:ring-brand'
