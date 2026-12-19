import type { Chord } from '../data/chords.ts'
import type { DiagramOrient } from '../lib/storage.ts'
import { STRING_NAMES } from '../lib/music.ts'

const STRING_WEIGHT = [3.1, 2.55, 2.05, 1.55, 1.15, 0.85]

export function ChordDiagram({
  chord,
  compact = false,
  orient = 'vertical',
}: {
  chord: Chord
  compact?: boolean
  orient?: DiagramOrient
}) {
  const turned = orient === 'horizontal'
  const label = turned
    ? `Griffbild ${chord.name}, waagerecht, Sattel links, dicke E oben`
    : `Griffbild ${chord.name}, hochkant`
  return (
    <svg
      className={['diagram', compact ? 'compact' : '', turned ? 'horizontal' : ''].filter(Boolean).join(' ')}
      viewBox={turned ? '0 0 336 206' : '0 0 380 250'}
      role="img"
      aria-label={label}
    >
      {turned ? <HorizontalBoard chord={chord} /> : <VerticalBoard chord={chord} />}
    </svg>
  )
}

export function DiagramTurn({
  orient,
  onChange,
}: {
  orient: DiagramOrient
  onChange: (orient: DiagramOrient) => void
}) {
  const horizontal = orient === 'horizontal'
  return (
    <button
      type="button"
      className={`turn${horizontal ? ' on' : ''}`}
      aria-pressed={horizontal}
      aria-label={horizontal ? 'Griffbild hochkant drehen' : 'Griffbild waagerecht drehen'}
      onClick={() => onChange(horizontal ? 'vertical' : 'horizontal')}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <path
          d="M12.6 6.1A5 5 0 1 0 13.2 9.4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M12.4 2.8v3.4H9"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      90°
    </button>
  )
}

function VerticalBoard({ chord }: { chord: Chord }) {
  const x0 = 112
  const dx = 34
  const y0 = 56
  const dy = 38
  return (
    <>
      {STRING_NAMES.map((name, index) => {
        const x = x0 + index * dx
        return (
          <g key={name}>
            <line
              x1={x}
              y1={y0}
              x2={x}
              y2={y0 + 4 * dy}
              stroke="var(--muted)"
              strokeWidth={STRING_WEIGHT[index]}
            />
            <text x={x} y={y0 + 4 * dy + 24} textAnchor="middle" fill="var(--muted)" fontSize="13">
              {name}
            </text>
            {chord.frets[index] === -1 && (
              <text x={x} y="38" textAnchor="middle" fill="var(--bad)" fontSize="20">
                ×
              </text>
            )}
            {chord.frets[index] === 0 && (
              <circle cx={x} cy="32" r="6.5" fill="none" stroke="var(--muted)" strokeWidth="1.6" />
            )}
          </g>
        )
      })}
      {Array.from({ length: 5 }, (_, index) => (
        <line
          key={index}
          x1={x0}
          y1={y0 + index * dy}
          x2={x0 + 5 * dx}
          y2={y0 + index * dy}
          stroke="var(--fg)"
          strokeOpacity={index === 0 ? 0.9 : 0.28}
          strokeWidth={index === 0 ? 6 : 1.2}
        />
      ))}
      {[1, 2, 3, 4].map((fret) => (
        <text
          key={fret}
          x={x0 - 18}
          y={y0 + (fret - 0.5) * dy}
          textAnchor="end"
          dominantBaseline="central"
          fill="var(--muted)"
          fontSize="13"
        >
          {fret}
        </text>
      ))}
      <Fingers chord={chord} x={(index) => x0 + index * dx} y={(_index, fret) => y0 + (fret - 0.5) * dy} />
    </>
  )
}

function HorizontalBoard({ chord }: { chord: Chord }) {
  const nameX = 16
  const markX = 44
  const nutX = 72
  const span = 60
  const top = 22
  const dy = 26
  const stringY = (index: number) => top + index * dy
  const y1 = stringY(0)
  const y2 = stringY(5)
  const labelY = y2 + 28
  return (
    <>
      {STRING_NAMES.map((name, index) => {
        const y = stringY(index)
        return (
          <g key={name}>
            <text x={nameX} y={y} textAnchor="middle" dominantBaseline="central" fill="var(--muted)" fontSize="14">
              {name}
            </text>
            {chord.frets[index] === -1 && (
              <text x={markX} y={y} textAnchor="middle" dominantBaseline="central" fill="var(--bad)" fontSize="18">
                ×
              </text>
            )}
            {chord.frets[index] === 0 && (
              <circle cx={markX} cy={y} r="6.5" fill="none" stroke="var(--muted)" strokeWidth="1.6" />
            )}
            <line
              x1={nutX}
              y1={y}
              x2={nutX + 4 * span}
              y2={y}
              stroke="var(--muted)"
              strokeWidth={STRING_WEIGHT[index]}
            />
          </g>
        )
      })}
      {Array.from({ length: 5 }, (_, index) => (
        <line
          key={index}
          x1={nutX + index * span}
          y1={y1}
          x2={nutX + index * span}
          y2={y2}
          stroke="var(--fg)"
          strokeOpacity={index === 0 ? 0.92 : 0.28}
          strokeWidth={index === 0 ? 7 : 1.3}
        />
      ))}
      {[1, 2, 3, 4].map((fret) => (
        <text
          key={fret}
          x={nutX + (fret - 0.5) * span}
          y={labelY}
          textAnchor="middle"
          fill="var(--muted)"
          fontSize="13"
        >
          {fret}
        </text>
      ))}
      <Fingers chord={chord} x={(_index, fret) => nutX + (fret - 0.5) * span} y={(index) => stringY(index)} />
    </>
  )
}

function Fingers({
  chord,
  x,
  y,
}: {
  chord: Chord
  x: (index: number, fret: number) => number
  y: (index: number, fret: number) => number
}) {
  return (
    <>
      {chord.frets.map((fret, index) => {
        if (fret <= 0) return null
        const cx = x(index, fret)
        const cy = y(index, fret)
        return (
          <g key={`${index}-${fret}`}>
            <circle cx={cx} cy={cy} r="13" fill="var(--accent)" />
            <text
              x={cx}
              y={cy}
              textAnchor="middle"
              dominantBaseline="central"
              fill="var(--accent-ink)"
              fontSize="15"
              fontWeight="650"
            >
              {chord.fingers[index] || ''}
            </text>
          </g>
        )
      })}
    </>
  )
}
