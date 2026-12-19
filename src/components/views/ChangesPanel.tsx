import { useRef } from 'react'
import { CHORD_MAP, type ChordId } from '../../data/chords.ts'
import { chordsOf, PROGRESSIONS } from '../../data/practice.ts'
import { useStore } from '../../state/store.tsx'
import { ChordDiagram, DiagramTurn } from '../ChordDiagram.tsx'
import { Slider } from '../Controls.tsx'

const GROUPS = ['Gemeinsam', 'Pop', 'Grundlagen', 'Rock']

function remainLabel(seconds: number, progress: number, running: boolean): string {
  if (!running) return `${Math.round(seconds)} s`
  const left = Math.max(0, seconds * (1 - progress))
  const tenths = Math.round(left * 10) / 10
  return `${tenths.toFixed(1).replace('.', ',')} s`
}

export function ChangesPanel() {
  const { settings, updateSettings, drill, startDrill, stopDrill } = useStore()
  const cardRef = useRef<HTMLElement>(null)
  const chords = chordsOf(settings)
  const safeIndex = chords.length ? drill.index % chords.length : 0
  const currentId = chords[safeIndex]
  const nextId = chords.length ? chords[(safeIndex + 1) % chords.length] : undefined
  const current = currentId ? CHORD_MAP[currentId] : undefined
  const next = nextId ? CHORD_MAP[nextId] : undefined
  const hint =
    settings.progressionId === 'custom'
      ? 'Deine Folge. Mindestens zwei Akkorde, höchstens acht.'
      : (PROGRESSIONS.find((item) => item.id === settings.progressionId)?.hint ?? '')
  const left = drill.running ? Math.max(0, settings.seconds * (1 - drill.progress)) : settings.seconds
  const soon = drill.running && left <= Math.min(1.15, settings.seconds * 0.3)
  const remain = remainLabel(settings.seconds, drill.progress, drill.running)
  const bar = drill.running ? Math.max(0, 1 - drill.progress) : 1

  function addChord(id: ChordId) {
    if (settings.customChords.length >= 8) return
    updateSettings({ customChords: [...settings.customChords, id], progressionId: 'custom' })
  }

  function removeAt(index: number) {
    updateSettings({ customChords: settings.customChords.filter((_, item) => item !== index) })
  }

  function toggleDrill() {
    if (drill.running) {
      stopDrill()
      return
    }
    startDrill()
    const card = cardRef.current
    if (!card) return
    const rect = card.getBoundingClientRect()
    const topLimit = document.querySelector('.topbar')?.getBoundingClientRect().bottom ?? 0
    const bottomLimit = document.querySelector('.tabbar')?.getBoundingClientRect().top ?? window.innerHeight
    if (rect.top < topLimit - 1 || rect.bottom > bottomLimit + 1) {
      card.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }

  return (
    <div className="stack">
      <header className="drill-intro">
        <p className="kicker">Wechsel-Trainer</p>
        <h1>Akkord für Akkord</h1>
      </header>
      {current && next && (
        <article className={`card drill-card${soon ? ' soon' : ''}`} ref={cardRef}>
          <div className="drill-head">
            <p className="drill-now" aria-live="polite">
              {current.name}
            </p>
            <div className="drill-controls">
              <p className="drill-time" aria-label={`Noch ${remain}`}>
                {remain}
              </p>
              <button type="button" className="primary drill-go" disabled={chords.length < 2} onClick={toggleDrill}>
                {drill.running ? 'Stopp' : 'Start'}
              </button>
            </div>
          </div>
          <div
            className={`drill-bar${soon ? ' soon' : ''}`}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(bar * 100)}
            aria-label="Zeit bis zum nächsten Akkord"
          >
            <span style={{ width: `${bar * 100}%`, transition: drill.running && drill.progress > 0.04 ? undefined : 'none' }} />
          </div>
          <div className="drill-orient">
            <DiagramTurn
              orient={settings.diagramOrient}
              onChange={(diagramOrient) => updateSettings({ diagramOrient })}
            />
          </div>
          <ChordDiagram chord={current} orient={settings.diagramOrient} />
          <div className="drill-next">
            <div>
              <p className="kicker">Als Nächstes</p>
              <p className="next-name">{next.name}</p>
            </div>
            <ChordDiagram chord={next} compact orient={settings.diagramOrient} />
          </div>
        </article>
      )}
      <Slider
        id="seconds"
        label="Sekunden pro Akkord"
        min={2}
        max={12}
        step={1}
        value={settings.seconds}
        onChange={(seconds) => updateSettings({ seconds })}
      />
      <div className="chips">
        <button
          type="button"
          className={`chip${settings.changeClick ? ' on' : ''}`}
          aria-pressed={settings.changeClick}
          onClick={() => updateSettings({ changeClick: !settings.changeClick })}
        >
          Klick beim Wechsel
        </button>
      </div>
      {chords.length < 2 && <p className="warn">Tipp mindestens zwei Akkorde an.</p>}
      <p className="sub">{hint}</p>
      {GROUPS.map((group) => (
        <div key={group}>
          <p className="kicker">{group}</p>
          <div className="chips">
            {PROGRESSIONS.filter((item) => item.group === group).map((item) => (
              <button
                key={item.id}
                type="button"
                className={`chip${settings.progressionId === item.id ? ' on' : ''}`}
                onClick={() => updateSettings({ progressionId: item.id })}
              >
                {item.name}
              </button>
            ))}
          </div>
        </div>
      ))}
      <div>
        <p className="kicker">Eigene</p>
        <div className="chips">
          <button
            type="button"
            className={`chip${settings.progressionId === 'custom' ? ' on' : ''}`}
            onClick={() => updateSettings({ progressionId: 'custom' })}
          >
            Eigene Folge
          </button>
        </div>
      </div>
      {settings.progressionId === 'custom' && (
        <div className="card">
          <p className="sub">Tippe Akkorde an, um die Folge zu bauen.</p>
          <div className="chips">
            {CHORD_MAP &&
              (Object.keys(CHORD_MAP) as ChordId[]).map((id) => (
                <button key={id} type="button" className="chip" onClick={() => addChord(id)}>
                  {CHORD_MAP[id].short}
                </button>
              ))}
          </div>
          <div className="chips">
            {settings.customChords.map((id, index) => (
              <button key={`${id}-${index}`} type="button" className="chip on" onClick={() => removeAt(index)}>
                {CHORD_MAP[id].short} ×
              </button>
            ))}
          </div>
          {settings.customChords.length >= 8 && <p className="sub">Höchstens 8 Akkorde.</p>}
        </div>
      )}
    </div>
  )
}
