import type { Chord } from '../data/chords.ts'
import { STRING_NAMES } from '../lib/music.ts'
import type { ProfileId } from '../lib/profiles.ts'

const STRING_Y = [74, 94, 114, 134, 154, 174]
const FRET_X = [96, 122, 146, 168, 188, 206]
const NUT = FRET_X[0]
const NECK_TOP = 56
const NECK_BOT = 192

function fingerX(fret: number): number {
  return (FRET_X[fret - 1] + FRET_X[fret]) / 2
}

export function FullGuitar({ profile, chord }: { profile: ProfileId; chord?: Chord }) {
  const sounding = STRING_Y.map((_, index) => (chord ? chord.frets[index] >= 0 : true))
  const firstSound = sounding.findIndex(Boolean)
  const lastSound = sounding.lastIndexOf(true)
  const strumX = profile === 'chris' ? 252 : 258
  const aria = chord
    ? `Ganze Gitarre für Rechtshänder, Akkord ${chord.name}. Kopfplatte links, Korpus rechts, dicke E-Saite oben.`
    : 'Gitarre in Rechtshänder-Spielposition. Kopfplatte links, Korpus rechts, dicke E-Saite oben zum Kinn, dünne e-Saite unten zum Boden.'

  return (
    <div className="guitar-block">
      <svg className="figure" viewBox="0 0 320 258" role="img" aria-label={aria}>
        <text x="160" y="16" textAnchor="middle" fill="var(--accent-strong)" fontSize="13" fontWeight="700">
          Oben · zum Kinn · dicke E
        </text>
        <text x="52" y="44" textAnchor="middle" fill="var(--muted)" fontSize="12" fontWeight="650">
          Kopf · Sattel
        </text>
        <text x="148" y="44" textAnchor="middle" fill="var(--accent-strong)" fontSize="12" fontWeight="700">
          linke Hand
        </text>
        <text x="262" y="44" textAnchor="middle" fill="var(--accent-strong)" fontSize="12" fontWeight="700">
          rechte Hand
        </text>

        {profile === 'chris' ? <ElectricBody /> : <ClassicalBody />}

        <rect x="28" y={NECK_TOP} width="70" height={NECK_BOT - NECK_TOP} rx="8" fill="var(--accent-soft)" stroke="var(--line)" />
        <rect x={NUT} y={NECK_TOP} width="112" height={NECK_BOT - NECK_TOP} fill="var(--accent-soft)" />
        <rect
          x={NUT}
          y={NECK_TOP}
          width={FRET_X[4] - NUT}
          height={NECK_BOT - NECK_TOP}
          fill="var(--accent)"
          opacity="0.14"
        />
        <rect x={NUT - 2} y={NECK_TOP} width="4" height={NECK_BOT - NECK_TOP} fill="var(--accent-strong)" />
        {FRET_X.slice(1).map((x) => (
          <line
            key={x}
            x1={x}
            y1={NECK_TOP}
            x2={x}
            y2={NECK_BOT}
            stroke="var(--fg)"
            strokeOpacity={x <= FRET_X[4] ? 0.55 : 0.28}
            strokeWidth={x === FRET_X[4] ? 2 : 1.2}
          />
        ))}

        {firstSound >= 0 && lastSound >= firstSound && (
          <rect
            x={strumX - 11}
            y={STRING_Y[firstSound] - 10}
            width="22"
            height={STRING_Y[lastSound] - STRING_Y[firstSound] + 20}
            rx="11"
            fill="var(--accent)"
            opacity="0.28"
          />
        )}

        {STRING_Y.map((y, index) => (
          <line
            key={STRING_NAMES[index]}
            x1="40"
            y1={y}
            x2="304"
            y2={y}
            stroke="var(--fg)"
            strokeWidth={3.4 - index * 0.42}
            strokeOpacity={sounding[index] ? 0.92 : 0.28}
            strokeDasharray={sounding[index] ? undefined : '2.5 3'}
            strokeLinecap="round"
          />
        ))}

        {STRING_NAMES.map((name, index) => (
          <text
            key={name}
            x="14"
            y={STRING_Y[index]}
            textAnchor="middle"
            dominantBaseline="middle"
            fill={index === 0 || index === 5 ? 'var(--accent-strong)' : 'var(--muted)'}
            fontSize="12"
            fontWeight="700"
          >
            {name}
          </text>
        ))}

        {chord &&
          chord.frets.map((fret, index) => {
            const y = STRING_Y[index]
            if (fret < 0) {
              return (
                <text key={`x-${index}`} x="78" y={y} textAnchor="middle" dominantBaseline="middle" fill="var(--bad)" fontSize="16" fontWeight="700">
                  ×
                </text>
              )
            }
            if (fret === 0) {
              return <circle key={`o-${index}`} cx="78" cy={y} r="5.5" fill="none" stroke="var(--fg)" strokeWidth="1.6" />
            }
            const x = fingerX(fret)
            return (
              <g key={`f-${index}`}>
                <circle cx={x} cy={y} r="8.5" fill="var(--accent)" />
                <text x={x} y={y} textAnchor="middle" dominantBaseline="middle" fill="var(--accent-ink)" fontSize="12" fontWeight="700">
                  {chord.fingers[index] || ''}
                </text>
              </g>
            )
          })}

        {[1, 2, 3, 4].map((fret) => (
          <text key={fret} x={fingerX(fret)} y="208" textAnchor="middle" fill="var(--muted)" fontSize="11" fontWeight="650">
            {fret}
          </text>
        ))}
        <text x="160" y="228" textAnchor="middle" fill="var(--accent-strong)" fontSize="13" fontWeight="700">
          Unten · zum Boden · dünne e
        </text>
        <text x="160" y="248" textAnchor="middle" fill="var(--muted)" fontSize="12">
          Griffbrett zu dir · Daumen hinten
        </text>
      </svg>
      {chord ? <FingerLegend /> : <HoldNotes profile={profile} />}
    </div>
  )
}

function ElectricBody() {
  return (
    <g>
      <path
        d="M198 78c10-28 48-36 78-24 22 8 30 30 24 48l8 14-8 14c8 20 2 46-28 58-32 14-66 2-76-26-6-16-8-52 2-84z"
        fill="var(--accent-soft)"
        stroke="var(--fg)"
        strokeOpacity="0.55"
        strokeWidth="1.5"
      />
      <rect x="226" y="86" width="14" height="72" rx="4" fill="var(--card)" stroke="var(--accent)" />
      <rect x="274" y="92" width="12" height="60" rx="4" fill="var(--card)" stroke="var(--muted)" />
    </g>
  )
}

function ClassicalBody() {
  return (
    <g>
      <path
        d="M200 86c8-34 52-42 84-20 16 12 16 32 4 44 20 10 26 40 8 64-24 30-70 28-86-2-10-18-14-52-10-86z"
        fill="var(--accent-soft)"
        stroke="var(--fg)"
        strokeOpacity="0.55"
        strokeWidth="1.5"
      />
      <circle cx="258" cy="124" r="16" fill="var(--bg)" stroke="var(--accent)" strokeWidth="3" />
      <circle cx="258" cy="124" r="6" fill="none" stroke="var(--accent)" strokeOpacity="0.7" />
    </g>
  )
}

function FingerLegend() {
  const fingers = [
    ['1', 'Zeigefinger'],
    ['2', 'Mittelfinger'],
    ['3', 'Ringfinger'],
    ['4', 'Kleiner Finger'],
  ] as const
  return (
    <div className="legend">
      {fingers.map(([number, name]) => (
        <span key={number}>
          <b>{number}</b> {name}
        </span>
      ))}
      <span>Daumen hinten am Hals</span>
      <span>○ leer spielen</span>
      <span>× nicht anschlagen</span>
    </div>
  )
}

function HoldNotes({ profile }: { profile: ProfileId }) {
  const strike = profile === 'chris' ? 'über den Tonabnehmern' : 'über dem Schallloch'
  return (
    <ul className="hold-notes">
      <li>Oben zum Kinn liegt die dicke E-Saite, die 6. Saite, der tiefe Ton.</li>
      <li>Unten zum Boden liegt die dünne e-Saite, die 1. Saite, der hohe Ton.</li>
      <li>Du schaust von vorne aufs Griffbrett. Die Saiten zeigen zu dir.</li>
      <li>Der Daumen der linken Hand stützt den Hals von hinten.</li>
      <li>Linke Hand greift, nah an der Kopfplatte, an den Bünden 1 bis 4.</li>
      <li>Rechte Hand schlägt {strike}.</li>
    </ul>
  )
}
