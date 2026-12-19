import { engine } from '../../audio/engine.ts'
import { PATTERN_MAP, PATTERNS } from '../../data/practice.ts'
import { useMetro } from '../../hooks/useMetro.ts'
import { useStore } from '../../state/store.tsx'
import { live } from '../../state/live.ts'
import { PatternGrid, Slider } from '../Controls.tsx'

export function MetroPanel() {
  const { settings, updateSettings, markPractice } = useStore()
  const metro = useMetro()
  const pattern = PATTERN_MAP[settings.patternId] ?? PATTERNS[1]

  function toggle() {
    if (metro.on) {
      engine.stopMetronome()
      return
    }
    engine.ensure()
    markPractice()
    engine.startMetronome({
      getBpm: () => live.bpm,
    })
  }

  return (
    <div className="stack">
      <header>
        <p className="kicker">Metronom</p>
        <h1>Anschlag</h1>
        <p className="sub">Acht Felder, ein Takt. Ein kurzer Klick auf die Schläge. Die Hand schwingt auch durch die Pausen.</p>
      </header>
      <div className="chips">
        {PATTERNS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`chip${item.id === settings.patternId ? ' on' : ''}`}
            onClick={() => updateSettings({ patternId: item.id })}
          >
            {item.name}
          </button>
        ))}
      </div>
      <PatternGrid steps={pattern.steps} active={metro.on ? metro.step : -1} />
      <p className="sub">{pattern.info}</p>
      <Slider
        id="bpm"
        label="Tempo"
        min={40}
        max={140}
        step={1}
        value={settings.bpm}
        suffix="BPM"
        onChange={(bpm) => updateSettings({ bpm })}
      />
      <Slider
        id="volume"
        label="Lautstärke"
        min={15}
        max={100}
        step={5}
        value={Math.round(settings.volume * 100)}
        suffix="%"
        onChange={(value) => updateSettings({ volume: value / 100 })}
      />
      <button type="button" className="primary wide" onClick={toggle}>
        {metro.on ? 'Stopp' : 'Start'}
      </button>
    </div>
  )
}
