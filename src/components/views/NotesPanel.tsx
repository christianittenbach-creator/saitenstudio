import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { engine } from '../../audio/engine.ts'
import { usePitch } from '../../hooks/usePitch.ts'
import {
  FIXED_MELODIES,
  notesFor,
  ONE_EXERCISES,
  parseCustom,
  progressKeyFor,
  songKeyFor,
  sourceInfo,
  sourceTitle,
  STRING_PAIRS,
  TWO_EXERCISES,
  type NoteSource,
} from '../../data/practice.ts'
import {
  formatCents,
  judgeFret,
  judgeMessage,
  noteName,
  STRING_HINTS,
  STRING_NAMES,
  stringFretMidi,
  type FretJudgement,
} from '../../lib/music.ts'
import { useStore } from '../../state/store.tsx'
import { live } from '../../state/live.ts'
import { Segment, Slider } from '../Controls.tsx'

type Run = 'wait' | 'beat' | null
type Mark = 'hit' | 'miss' | 'pending'

function detailLine(judgement: FretJudgement): string {
  if (judgement.cents == null || !judgement.heard) return ''
  const fret = judgement.heardFret == null ? '' : ` · Bund ${judgement.heardFret}`
  return `${judgement.heard}${fret} · ${formatCents(judgement.cents)}`
}

function FretRuler({ stringIndex, fret }: { stringIndex: number; fret: number | null }) {
  const x = (value: number) => 18 + value * 21
  return (
    <svg className="ruler" viewBox="0 0 360 78" role="img" aria-label={`Saite ${STRING_NAMES[stringIndex]}, Bund ${fret ?? '—'}`}>
      <line x1="10" y1="34" x2="350" y2="34" stroke="var(--muted)" strokeWidth="2" />
      {Array.from({ length: 16 }, (_, index) => (
        <line
          key={index}
          x1={x(index)}
          y1={index === 0 ? 16 : 22}
          x2={x(index)}
          y2={index === 0 ? 52 : 46}
          stroke="var(--muted)"
          strokeWidth={index === 0 ? 4 : 1}
        />
      ))}
      {[3, 5, 7, 9, 12, 15].map((mark) => (
        <text key={mark} x={x(mark)} y="72" textAnchor="middle" fill="var(--muted)" fontSize="12">
          {mark}
        </text>
      ))}
      {fret != null && <circle cx={x(fret)} cy="34" r="8" fill="var(--accent)" />}
    </svg>
  )
}

export function NotesPanel() {
  const {
    settings,
    updateSettings,
    pendingMelodyId,
    clearPendingMelody,
    markPractice,
    bumpProgress,
  } = useStore()
  const [source, setSource] = useState<NoteSource>(() =>
    settings.stringMode === '2' ? { kind: 'two', id: 'leer' } : { kind: 'one', id: 'treppe' },
  )
  const [index, setIndex] = useState(0)
  const [running, setRunning] = useState<Run>(null)
  const [done, setDone] = useState(false)
  const [results, setResults] = useState<Mark[]>([])
  const [feedback, setFeedback] = useState('Bereit, wenn du es bist.')
  const [detail, setDetail] = useState('')
  const [customError, setCustomError] = useState('')
  const [draft, setDraft] = useState(settings.customMelody)
  const [flash, setFlash] = useState(false)
  const notes = useMemo(
    () => notesFor(source, settings.stringA, settings.stringB),
    [source, settings.stringA, settings.stringB],
  )
  const listen = running === 'wait' || running === 'beat'
  const snapshot = usePitch(listen)
  const indexRef = useRef(0)
  const notesRef = useRef(notes)
  const sourceRef = useRef(source)
  const snapRef = useRef(snapshot)
  const hits = useRef(0)
  const lock = useRef(false)
  const armed = useRef(true)
  const looped = useRef(false)
  const history = useRef<{ at: number; freq: number | null; clarity: number; rms: number }[]>([])
  useLayoutEffect(() => {
    indexRef.current = index
    notesRef.current = notes
    sourceRef.current = source
    snapRef.current = snapshot
  })

  const safeIndex = notes.length ? index % notes.length : 0
  const current = notes[safeIndex]

  useEffect(() => {
    if (!pendingMelodyId) return
    if (FIXED_MELODIES[pendingMelodyId]) {
      setSource({ kind: 'fixed', id: pendingMelodyId })
      setIndex(0)
      indexRef.current = 0
      setDone(false)
      setRunning(null)
      setResults([])
      setFeedback(FIXED_MELODIES[pendingMelodyId].info)
    }
    clearPendingMelody()
  }, [pendingMelodyId, clearPendingMelody])

  useEffect(() => {
    lock.current = false
    hits.current = 0
  }, [index])

  useEffect(() => {
    armed.current = true
    hits.current = 0
    lock.current = false
  }, [source])

  useEffect(() => () => engine.stopExercise(), [])

  useEffect(() => {
    if (!listen || !snapshot) return
    history.current.push({ at: Date.now(), freq: snapshot.freq, clarity: snapshot.clarity, rms: snapshot.rms })
    history.current = history.current.filter((item) => Date.now() - item.at < 360)
  }, [snapshot, listen])

  useEffect(() => {
    if (running !== 'wait' || !current) return
    const judged = judgeFret(snapshot?.freq ?? null, snapshot?.clarity ?? 0, snapshot?.rms ?? 0, current.string, current.fret)
    setFeedback(judgeMessage(judged))
    setDetail(detailLine(judged))
    if (!armed.current) {
      if (judged.kind === 'silence' || judged.kind === 'unclear') armed.current = true
      return
    }
    if (judged.kind === 'hit') {
      hits.current += 1
      if (hits.current >= 2 && !lock.current) {
        lock.current = true
        hits.current = 0
        armed.current = false
        succeed()
      }
    } else if (judged.kind === 'flat' || judged.kind === 'sharp' || judged.kind === 'wrong-fret' || judged.kind === 'other') {
      hits.current = 0
    }
    // succeed is stable enough for this panel: it only reads refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, snapshot, current, index])

  function finishRound() {
    setRunning(null)
    setDone(true)
    setIndex(0)
    indexRef.current = 0
    setFeedback('Runde geschafft.')
    markPractice()
    const key = progressKeyFor(sourceRef.current)
    if (key) bumpProgress(key)
    const song = songKeyFor(sourceRef.current)
    if (song) bumpProgress(song)
  }

  function succeed() {
    setFlash(true)
    navigator.vibrate?.(16)
    window.setTimeout(() => {
      setFlash(false)
      const list = notesRef.current
      const here = indexRef.current
      if (here + 1 >= list.length) finishRound()
      else {
        indexRef.current = here + 1
        setIndex(here + 1)
      }
    }, 260)
  }

  function stopRun() {
    engine.stopExercise()
    setRunning(null)
    setFlash(false)
  }

  function skip() {
    if (running !== 'wait' || lock.current) return
    lock.current = true
    hits.current = 0
    succeed()
  }

  function begin(next: Run) {
    if (!notes.length) return
    stopRun()
    setDone(false)
    setIndex(0)
    indexRef.current = 0
    setResults(notes.map(() => 'pending'))
    looped.current = false
    history.current = []
    armed.current = true
    engine.ensure()
    void engine.startMic()
    setRunning(next)
    markPractice()
    if (next === 'beat') {
      engine.startBeats(
        () => live.noteBpm,
        () => live.noteClick,
        (beat) => {
          const list = notesRef.current
          if (!list.length) return
          const noteIndex = beat % list.length
          const note = list[noteIndex]
          const samples = history.current.filter((item) => Date.now() - item.at < 320)
          const currentSnap = snapRef.current
          const pool = currentSnap ? [...samples, { at: Date.now(), ...currentSnap }] : samples
          const ok = pool.some(
            (sample) => judgeFret(sample.freq, sample.clarity, sample.rms, note.string, note.fret).kind === 'hit',
          )
          const judged = judgeFret(
            currentSnap?.freq ?? null,
            currentSnap?.clarity ?? 0,
            currentSnap?.rms ?? 0,
            note.string,
            note.fret,
          )
          indexRef.current = noteIndex
          setIndex(noteIndex)
          setResults((prev) => {
            const copy = prev.length === list.length ? [...prev] : list.map(() => 'pending' as Mark)
            copy[noteIndex] = ok ? 'hit' : 'miss'
            return copy
          })
          setFeedback(ok ? 'Sitzt.' : judgeMessage(judged))
          setDetail(detailLine(judged))
          if (beat >= list.length && !looped.current) {
            looped.current = true
            const key = progressKeyFor(sourceRef.current)
            if (key) bumpProgress(key)
            const song = songKeyFor(sourceRef.current)
            if (song) bumpProgress(song)
          }
        },
      )
    }
  }

  function pickOne(id: string) {
    stopRun()
    setSource({ kind: 'one', id })
    setDone(false)
    setIndex(0)
    setResults([])
  }

  function pickTwo(id: string) {
    stopRun()
    setSource({ kind: 'two', id })
    setDone(false)
    setIndex(0)
    setResults([])
  }

  function applyCustom() {
    const parsed = parseCustom(draft, settings.stringMode, settings.stringA, settings.stringB)
    if ('error' in parsed) {
      setCustomError(parsed.error)
      return
    }
    setCustomError('')
    updateSettings({ customMelody: draft })
    stopRun()
    setSource({ kind: 'custom', notes: parsed.notes })
    setDone(false)
    setIndex(0)
    setResults([])
  }

  const hitsCount = results.filter((item) => item === 'hit').length
  const played = results.filter((item) => item === 'hit' || item === 'miss').length
  const targetLabel = current ? `${STRING_NAMES[current.string]} · Bund ${current.fret} · ${noteName(stringFretMidi(current.string, current.fret))}` : '—'

  return (
    <div className="stack">
      <header>
        <p className="kicker">Töne</p>
        <h1>{sourceTitle(source)}</h1>
        <p className="sub">{sourceInfo(source)}</p>
      </header>
      <Segment
        label="Saiten"
        value={settings.stringMode}
        options={[
          { id: '1', label: '1 Saite' },
          { id: '2', label: '2 Saiten' },
        ]}
        onChange={(mode) => {
          updateSettings({ stringMode: mode })
          if (source.kind === 'fixed') return
          if (mode === '1') pickOne('treppe')
          else pickTwo('leer')
        }}
      />
      {source.kind === 'fixed' && <p className="banner">Diese Folge hat feste Saiten. Die Schalter darunter gelten für die anderen Übungen.</p>}
      {settings.stringMode === '1' ? (
        <div className="chips">
          {STRING_NAMES.map((name, stringIndex) => (
            <button
              key={name}
              type="button"
              className={`chip${settings.stringA === stringIndex ? ' on' : ''}`}
              onClick={() => updateSettings({ stringA: stringIndex })}
            >
              {name}
            </button>
          ))}
        </div>
      ) : (
        <div className="chips">
          {STRING_PAIRS.map((pair) => (
            <button
              key={pair.label}
              type="button"
              className={`chip${settings.stringA === pair.a && settings.stringB === pair.b ? ' on' : ''}`}
              onClick={() => updateSettings({ stringA: pair.a, stringB: pair.b })}
            >
              {pair.label}
            </button>
          ))}
        </div>
      )}
      <div className="chips">
        {source.kind === 'fixed' && <button type="button" className="chip on">{FIXED_MELODIES[source.id]?.title}</button>}
        {(settings.stringMode === '1' ? ONE_EXERCISES : TWO_EXERCISES).map((item) => {
          const on =
            (source.kind === 'one' && item.id === source.id) || (source.kind === 'two' && item.id === source.id)
          return (
            <button
              key={item.id}
              type="button"
              className={`chip${on ? ' on' : ''}`}
              onClick={() => (settings.stringMode === '1' ? pickOne(item.id) : pickTwo(item.id))}
            >
              {item.name}
            </button>
          )
        })}
        <button type="button" className={`chip${source.kind === 'custom' ? ' on' : ''}`} onClick={() => document.getElementById('custom-melody')?.focus()}>
          Eigene
        </button>
      </div>
      {current && (
        <article className={`card tune-read ${flash ? 'ok' : ''}`}>
          <p className="kicker">Ziel</p>
          <p className="hero-name">{targetLabel}</p>
          <p className="sub">{STRING_HINTS[current.string]}</p>
          <FretRuler stringIndex={current.string} fret={current.fret} />
          <p className={`live judge-${feedback === 'Sitzt.' ? 'hit' : 'text'}`} aria-live="polite">
            {feedback}
          </p>
          {detail && <p className="sub">{detail}</p>}
        </article>
      )}
      <div className="cells">
        {notes.map((item, noteIndex) => (
          <button
            key={`${item.string}-${item.fret}-${noteIndex}`}
            type="button"
            className={`cell${noteIndex === safeIndex && running ? ' on' : ''}${results[noteIndex] === 'hit' ? ' hit' : ''}${results[noteIndex] === 'miss' ? ' miss' : ''}${flash && noteIndex === safeIndex ? ' flash' : ''}`}
            onClick={() => {
              if (running) return
              setIndex(noteIndex)
            }}
          >
            <span>{STRING_NAMES[item.string]}</span>
            <strong>{item.fret}</strong>
          </button>
        ))}
      </div>
      {running === 'beat' && played > 0 && (
        <p className="sub">
          {hitsCount} von {notes.length} getroffen in diesem Durchgang.
        </p>
      )}
      {done && <p className="banner">Runde geschafft. Nochmal, oder eine andere Folge.</p>}
      <Segment
        label="Zuhören"
        value={settings.noteListen}
        options={[
          { id: 'wait', label: 'Warte auf mich' },
          { id: 'beat', label: 'Im Takt' },
        ]}
        onChange={(noteListen) => updateSettings({ noteListen })}
      />
      <p className="sub">
        {settings.noteListen === 'wait'
          ? 'Bleibt stehen, bis der Ton sitzt. Trefferfenster etwa ±35 Cent. Das Stimmgerät ist strenger.'
          : 'Läuft mit Klick weiter und merkt sich Treffer und Daneben. Kopfhörer helfen, damit das Mikro den Klick nicht mitzählt.'}
      </p>
      {settings.noteListen === 'beat' && (
        <Slider
          id="note-bpm"
          label="Tempo"
          min={40}
          max={120}
          step={1}
          value={settings.noteBpm}
          suffix="BPM"
          onChange={(noteBpm) => updateSettings({ noteBpm })}
        />
      )}
      {settings.noteListen === 'beat' && (
        <button
          type="button"
          className={`chip${settings.noteClick ? ' on' : ''}`}
          aria-pressed={settings.noteClick}
          onClick={() => updateSettings({ noteClick: !settings.noteClick })}
        >
          Klick
        </button>
      )}
      <div className="actions">
        {running ? (
          <button type="button" className="primary" onClick={stopRun}>
            Stopp
          </button>
        ) : (
          <button type="button" className="primary" onClick={() => begin(settings.noteListen)} disabled={!notes.length}>
            {settings.noteListen === 'wait' ? 'Warte auf mich' : 'Im Takt starten'}
          </button>
        )}
        {running === 'wait' && (
          <button type="button" className="ghost" onClick={skip}>
            Überspringen
          </button>
        )}
      </div>
      <div className="card">
        <label htmlFor="custom-melody">Eigene Folge</label>
        <p className="sub">
          {settings.stringMode === '1'
            ? `Bundzahlen von 0 bis 15 für die ${STRING_NAMES[settings.stringA]}-Saite. Zum Beispiel 3 3 5 7.`
            : 'Nur Zahlen: ungerade Töne auf der ersten Saite, gerade auf der zweiten. Oder mit Saite: e3 H5 e7. E ist tief, e ist hoch.'}
        </p>
        <div className="row">
          <input
            id="custom-melody"
            type="text"
            value={draft}
            autoComplete="off"
            inputMode="text"
            placeholder={settings.stringMode === '1' ? '3 3 5 7' : 'e0 H0 e3'}
            onChange={(event) => {
              setDraft(event.target.value)
              setCustomError('')
            }}
          />
          <button type="button" onClick={applyCustom}>
            Übernehmen
          </button>
        </div>
        {customError && (
          <p className="warn" role="alert">
            {customError}
          </p>
        )}
      </div>
    </div>
  )
}
