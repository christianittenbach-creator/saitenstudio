import { useEffect, useRef, useState } from 'react'
import { scoreChord, spectrumToChroma, verdictLabel, type ChordScore } from '../../audio/chordMatch.ts'
import { engine } from '../../audio/engine.ts'
import { CHORD_MAP, CHORDS, chordPitchClasses, type ChordId } from '../../data/chords.ts'
import { micMessage, useMic } from '../../hooks/usePitch.ts'
import { rmsOf } from '../../lib/music.ts'
import { useStore } from '../../state/store.tsx'
import { ChordDiagram, DiagramTurn } from '../ChordDiagram.tsx'
import { FullGuitar } from '../FullGuitar.tsx'
import { Segment } from '../Controls.tsx'

export function ChordsView() {
  const { profile, pendingChordId, clearPendingChord, settings, updateSettings } = useStore()
  const [selected, setSelected] = useState<ChordId>('Em')
  const [shape, setShape] = useState<'guitar' | 'diagram'>('guitar')
  const [score, setScore] = useState<ChordScore | null>(null)
  const mic = useMic()
  const smooth = useRef(0)
  const chord = CHORD_MAP[selected]

  useEffect(() => {
    if (!pendingChordId) return
    setSelected(pendingChordId)
    clearPendingChord()
  }, [pendingChordId, clearPendingChord])

  useEffect(() => {
    smooth.current = 0
    setScore(null)
  }, [selected])

  useEffect(() => {
    if (!mic.listening) return
    const id = window.setInterval(() => {
      const spec = engine.readSpectrum()
      const read = engine.readTimeDomain()
      if (!spec || !read) return
      const rms = rmsOf(read.samples)
      const chroma = spectrumToChroma(spec.bins, spec.sampleRate, spec.fftSize)
      const next = scoreChord(chroma, chordPitchClasses(chord.frets), rms)
      smooth.current = smooth.current * 0.55 + next.score * 0.45
      let verdict = next.verdict
      if (next.verdict !== 'quiet') {
        if (smooth.current > 0.28) verdict = 'match'
        else if (smooth.current > 0.12) verdict = 'close'
        else verdict = 'miss'
      }
      setScore({ ...next, score: smooth.current, verdict })
    }, 180)
    return () => window.clearInterval(id)
  }, [mic.listening, chord])

  return (
    <section className="stack">
      <header>
        <p className="kicker">Akkorde</p>
        <h1>Griffe</h1>
        <p className="sub">1 Zeigefinger, 2 Mittelfinger, 3 Ringfinger, 4 kleiner Finger. × nicht anschlagen, Kreis heißt leere Saite.</p>
      </header>
      <div>
        <p className="kicker">Grundakkorde</p>
        <div className="chips">
          {CHORDS.filter((item) => item.group === 'basic').map((item) => (
            <button
              key={item.id}
              type="button"
              className={`chip${item.id === selected ? ' on' : ''}`}
              onClick={() => setSelected(item.id)}
            >
              {item.short}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="kicker">Ohne Barré</p>
        <div className="chips">
          {CHORDS.filter((item) => item.group === 'easy-f').map((item) => (
            <button
              key={item.id}
              type="button"
              className={`chip featured${item.id === selected ? ' on' : ''}`}
              onClick={() => setSelected(item.id)}
            >
              {item.name}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="kicker">Bonus, wenn die Basis sitzt</p>
        <div className="chips">
          {CHORDS.filter((item) => item.group === 'bonus').map((item) => (
            <button
              key={item.id}
              type="button"
              className={`chip${item.id === selected ? ' on' : ''}`}
              onClick={() => setSelected(item.id)}
            >
              {item.short}
            </button>
          ))}
        </div>
      </div>
      <article className={`card${chord.group === 'easy-f' ? ' feature' : ''}`}>
        <h2>{chord.name}</h2>
        <div className="shape-row">
          <Segment
            label="Darstellung"
            value={shape}
            onChange={setShape}
            options={[
              { id: 'guitar', label: 'Ganze Gitarre' },
              { id: 'diagram', label: 'Griffbild' },
            ]}
          />
          <DiagramTurn
            orient={settings.diagramOrient}
            onChange={(diagramOrient) => updateSettings({ diagramOrient })}
          />
        </div>
        {shape === 'guitar' ? (
          <FullGuitar profile={profile === 'chris' ? 'chris' : 'juli'} chord={chord} />
        ) : (
          <ChordDiagram chord={chord} orient={settings.diagramOrient} />
        )}
        <p>{chord.tip}</p>
        <button type="button" className="ghost wide" aria-pressed={mic.listening} onClick={mic.toggle}>
          {mic.listening ? 'Zuhören aus' : 'Zuhören (Beta)'}
        </button>
        <p className="sub">
          Sechs Saiten auf einmal erkennt ein Handy-Mikro nur grob. Ein einzelner Ton, wie im Stimmgerät oder im Töne-Trainer, ist deutlich sicherer.
        </p>
        {mic.error && <p className="warn">{micMessage(mic.error, '')}</p>}
        {mic.listening && score && (
          <div className={`verdict verdict-${score.verdict}`}>
            <strong>{verdictLabel(score.verdict)}</strong>
            <p className="sub">{score.heard.length ? `Gehört ungefähr: ${score.heard.join(', ')}` : 'Noch keine klaren Töne.'}</p>
          </div>
        )}
      </article>
    </section>
  )
}
