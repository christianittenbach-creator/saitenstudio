import { BEAT_LABELS, type Strum } from '../data/practice.ts'

export function PatternGrid({ steps, active }: { steps: readonly Strum[]; active: number }) {
  return (
    <div className="pattern" aria-hidden="true">
      {BEAT_LABELS.map((label, index) => {
        const mark = steps[index] ?? ''
        const symbol = mark === 'D' ? '↓' : mark === 'U' ? '↑' : '·'
        return (
          <div key={label} className={index === active ? 'on' : ''} data-empty={mark ? 'no' : 'yes'}>
            <span>{label}</span>
            <strong>{symbol}</strong>
          </div>
        )
      })}
    </div>
  )
}

export function Slider({
  id,
  label,
  min,
  max,
  step,
  value,
  suffix,
  onChange,
}: {
  id: string
  label: string
  min: number
  max: number
  step: number
  value: number
  suffix?: string
  onChange: (value: number) => void
}) {
  const span = max - min || 1
  const fill = Math.min(100, Math.max(0, ((value - min) / span) * 100))
  return (
    <div className="slider">
      <div className="slider-top">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id}>
          {value}
          {suffix ? ` ${suffix}` : ''}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ ['--fill' as string]: `${fill}%` }}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  )
}

export function Segment<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: readonly { id: T; label: string }[]
  onChange: (id: T) => void
}) {
  return (
    <div className="segment" role="tablist" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          role="tab"
          aria-selected={option.id === value}
          className={option.id === value ? 'on' : ''}
          onClick={() => onChange(option.id)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
