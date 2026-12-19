import { STRING_NAMES } from '../lib/music.ts'
import type { ProfileId } from '../lib/profiles.ts'

const CHRIS_ORDER = [5, 4, 3, 2, 1, 0]
const JULI_TOP = [2, 1, 0]
const JULI_BOTTOM = [3, 4, 5]

export function Headstock({ profile, active }: { profile: ProfileId; active: number }) {
  const name = STRING_NAMES[active]
  const aria =
    profile === 'chris'
      ? `Kopfplatte der E-Gitarre, sechs Wirbel in einer Reihe. Vom Sattel nach außen: E, A, D, G, H, e. Leuchtend ist ${name}.`
      : `Kopfplatte der Konzertgitarre, drei Wirbel oben und drei unten. Oben vom Sattel nach außen E, A, D. Unten e, H, G. Leuchtend ist ${name}.`
  return (
    <div className="guitar-block">
      <svg className="figure" viewBox={profile === 'chris' ? '0 0 320 148' : '0 0 320 196'} role="img" aria-label={aria}>
        {profile === 'chris' ? <SixInline active={active} /> : <ThreePlusThree active={active} />}
      </svg>
      <p className="sub">
        {profile === 'chris'
          ? 'Pacifica: alle sechs Wirbel oben, vom Sattel nach außen E, A, D, G, H, e.'
          : 'CS40: oben vom Sattel nach außen E, A, D. Unten vom Sattel nach außen e, H, G.'}
      </p>
      <p>
        Folge der {name}-Saite bis zum leuchtenden Wirbel. Dreh langsam und schau auf die Nadel. Spannen macht den Ton höher, lockern tiefer. Ist die Saite zu hoch, dreh kurz unter den Zielton und stimm von unten hoch.
      </p>
    </div>
  )
}

function SixInline({ active }: { active: number }) {
  const xs = [34, 78, 122, 166, 210, 254]
  return (
    <g>
      <path d="M18 46h270v62H48c-20 0-30-14-30-31s10-31 30-31z" fill="var(--accent-soft)" stroke="var(--line)" />
      <rect x="286" y="40" width="5" height="74" rx="1" fill="var(--accent-strong)" />
      {CHRIS_ORDER.map((stringIndex, index) => (
        <line key={`stem-${stringIndex}`} x1={xs[index]} y1={34} x2={xs[index]} y2={58} stroke="var(--muted)" strokeWidth="2" />
      ))}
      {CHRIS_ORDER.map((stringIndex, index) => (
        <Peg key={stringIndex} x={xs[index]} y={36} stringIndex={stringIndex} active={active} />
      ))}
      <text x="34" y="132" textAnchor="middle" fill="var(--muted)" fontSize="12">
        außen
      </text>
      <text x="286" y="132" textAnchor="middle" fill="var(--accent-strong)" fontSize="12" fontWeight="700">
        Sattel
      </text>
      <path d="M250 124H70" stroke="var(--muted)" strokeWidth="1.2" />
      <path d="M78 118l-10 6 10 6" fill="none" stroke="var(--muted)" strokeWidth="1.2" />
    </g>
  )
}

function ThreePlusThree({ active }: { active: number }) {
  const xs = [78, 148, 218]
  return (
    <g>
      <path d="M36 28h236v140H70c-24 0-34-28-34-70s10-70 34-70z" fill="var(--accent-soft)" stroke="var(--line)" />
      <rect x="270" y="24" width="5" height="148" rx="1" fill="var(--accent-strong)" />
      <text x="16" y="58" textAnchor="middle" fill="var(--muted)" fontSize="11">
        oben
      </text>
      <text x="16" y="138" textAnchor="middle" fill="var(--muted)" fontSize="11">
        unten
      </text>
      {JULI_TOP.map((stringIndex, index) => (
        <Peg key={stringIndex} x={xs[index]} y={52} stringIndex={stringIndex} active={active} />
      ))}
      {JULI_BOTTOM.map((stringIndex, index) => (
        <Peg key={`b-${stringIndex}`} x={xs[index]} y={132} stringIndex={stringIndex} active={active} />
      ))}
      <text x="78" y="184" textAnchor="middle" fill="var(--muted)" fontSize="12">
        außen
      </text>
      <text x="248" y="184" textAnchor="middle" fill="var(--accent-strong)" fontSize="12" fontWeight="700">
        Sattel
      </text>
    </g>
  )
}

function Peg({ x, y, stringIndex, active }: { x: number; y: number; stringIndex: number; active: number }) {
  const on = stringIndex === active
  return (
    <g>
      {on && <circle cx={x} cy={y} r="16" fill="none" stroke="var(--accent)" strokeWidth="2" />}
      <circle cx={x} cy={y} r="12" fill={on ? 'var(--accent)' : 'var(--card)'} stroke={on ? 'var(--accent)' : 'var(--muted)'} strokeWidth="1.4" />
      <text
        x={x}
        y={y}
        textAnchor="middle"
        dominantBaseline="middle"
        fill={on ? 'var(--accent-ink)' : 'var(--fg)'}
        fontSize="13"
        fontWeight="700"
      >
        {STRING_NAMES[stringIndex]}
      </text>
    </g>
  )
}
