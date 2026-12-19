import type { ReactNode } from 'react'

function Glyph({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  )
}

export function IconToday() {
  return (
    <Glyph>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.1 5.1l1.6 1.6M17.3 17.3l1.6 1.6M18.9 5.1l-1.6 1.6M6.7 17.3l-1.6 1.6" />
    </Glyph>
  )
}

export function IconTune() {
  return (
    <Glyph>
      <path d="M8 3.5v8.2a4 4 0 0 0 8 0V3.5" />
      <path d="M12 15.7V21" />
    </Glyph>
  )
}

export function IconChord() {
  return (
    <Glyph>
      <path d="M4 19h16" />
      <path d="M7 19V7M12 19V5M17 19V9" />
      <circle cx="7" cy="10" r="1.3" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none" />
      <circle cx="17" cy="9" r="1.3" fill="currentColor" stroke="none" />
    </Glyph>
  )
}

export function IconPractice() {
  return (
    <Glyph>
      <path d="M12 3 6 21h12L12 3z" />
      <path d="M12 21V10" />
    </Glyph>
  )
}

export function IconGoal() {
  return (
    <Glyph>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
    </Glyph>
  )
}

export function IconSun() {
  return (
    <Glyph>
      <circle cx="12" cy="12" r="3.5" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" />
    </Glyph>
  )
}

export function IconMoon() {
  return (
    <Glyph>
      <path d="M16 3.2A8.2 8.2 0 1 0 20.8 14 6.4 6.4 0 0 1 16 3.2z" />
    </Glyph>
  )
}

export function IconMark() {
  return (
    <Glyph>
      <path d="M8 16c2.5-4 4-7.2 4-10" />
      <path d="M7 7.5c1.6.2 3.2-.2 5-1.5 1.8 1.3 3.4 1.7 5 1.5" />
      <path d="M6 12h.01M10 18h.01M14 14h.01" />
    </Glyph>
  )
}
