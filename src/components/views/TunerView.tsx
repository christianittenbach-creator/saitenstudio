import { useEffect, useRef, useState } from 'react'
import { useMic, usePitch, micMessage } from '../../hooks/usePitch.ts'
import {
  CENTS_IN_TUNE,
  centsBetween,
  foldTowardTarget,
  formatCents,
  formatHz,
  freqToMidi,
  midiToFreq,
  noteName,
  OPEN_MIDI,
  STRING_HINTS,
  STRING_NAMES,
} from '../../lib/music.ts'
import { useStore } from '../../state/store.tsx'
import { Headstock } from '../Headstock.tsx'

export function TunerView() {
  const { profile, settings, updateSettings } = useStore()
  const [stringIndex, setStringIndex] = useState(0)
  const [tunedNote, setTunedNote] = useState('')
  const mic = useMic()
  const snapshot = usePitch(mic.listening)
  const stable = useRef(0)
  const target = midiToFreq(OPEN_MIDI[stringIndex])
  const folded = snapshot?.freq != null ? foldTowardTarget(snapshot.freq, target) : null
  const cents = folded != null ? centsBetween(folded, target) : null
  const clear =
    cents != null &&
    Math.abs(cents) <= CENTS_IN_TUNE &&
    (snapshot?.clarity ?? 0) >= 0.72 &&
    (snapshot?.rms ?? 0) >= 0.012
  const near = cents != null && Math.abs(cents) <= 18
  const toneClass = !mic.listening || cents == null ? 'idle' : clear ? 'ok' : near ? 'near' : 'off'
  const heard = folded != null ? noteName(Math.round(freqToMidi(folded))) : ''
  const pin = cents == null ? 50 : ((Math.max(-50, Math.min(50, cents)) + 50) / 100) * 100
  const heardString = nearestOpenString(snapshot?.freq ?? null, snapshot?.clarity ?? 0, snapshot?.rms ?? 0)
  const peg = heardString ?? stringIndex
  const level = Math.min(100, (snapshot?.rms ?? 0) * 700)

  useEffect(() => {
    stable.current = 0
  }, [stringIndex])

  useEffect(() => {
    if (!settings.autoTune || !mic.listening || cents == null) {
      stable.current = 0
      return
    }
    if (!clear) {
      stable.current = 0
      return
    }
    stable.current += 110
    if (stable.current < 1000) return
    stable.current = 0
    if (stringIndex >= 5) {
      setTunedNote('Die hohe e sitzt. Alle sechs Saiten sind dran gewesen.')
      return
    }
    setTunedNote(`${STRING_NAMES[stringIndex]} stimmt. Weiter mit ${STRING_NAMES[stringIndex + 1]}.`)
    setStringIndex((value) => Math.min(5, value + 1))
  }, [snapshot, settings.autoTune, mic.listening, stringIndex, cents, clear])

  function pick(index: number) {
    setStringIndex(index)
    setTunedNote('')
  }

  let live = 'Mikrofon ist aus.'
  if (mic.listening && cents == null) live = `Spiel die ${STRING_NAMES[stringIndex]}-Saite.`
  else if (mic.listening && clear) live = `${STRING_NAMES[stringIndex]} stimmt.`
  else if (mic.listening && cents != null && cents < 0) live = `${STRING_NAMES[stringIndex]} ist zu tief.`
  else if (mic.listening && cents != null) live = `${STRING_NAMES[stringIndex]} ist zu hoch.`

  const idle = mic.listening
    ? 'Mikrofon hört zu. Es bleibt alles auf diesem Gerät, nichts wird verschickt.'
    : 'Mikrofon ist aus. Tippe auf „Mikrofon an“. Wenn der Browser fragt, erlaube den Zugriff. Es bleibt alles auf diesem Handy.'

  return (
    <section className="stack">
      <header>
        <p className="kicker">Stimmgerät</p>
        <h1>E A D G H e</h1>
        <p className="sub">Grün heißt: höchstens 5 Cent daneben. H ist die zweite Saite.</p>
      </header>
      <div className="chips">
        {STRING_NAMES.map((name, index) => (
          <button
            key={name}
            type="button"
            className={`chip string-chip${index === stringIndex ? ' on' : ''}`}
            onClick={() => pick(index)}
            aria-pressed={index === stringIndex}
          >
            <strong>{name}</strong>
            <span>{Math.round(midiToFreq(OPEN_MIDI[index]))} Hz</span>
          </button>
        ))}
      </div>
      <article className="card">
        <Headstock profile={profile === 'chris' ? 'chris' : 'juli'} active={peg} />
        {heardString != null && heardString !== stringIndex && (
          <p className="banner">
            Gewählt ist {STRING_NAMES[stringIndex]}. Das Mikro liegt näher an {STRING_NAMES[heardString]}, dieser Wirbel leuchtet.
          </p>
        )}
      </article>
      <div className={`tune-read ${toneClass}`}>
        <p className="tune-string">{STRING_HINTS[stringIndex]}</p>
        <p className="tune-cents">{cents == null ? 'bereit' : clear ? 'stimmt' : formatCents(cents)}</p>
        <p className="tune-hz">
          {folded != null ? `${heard} · ${formatHz(folded)}` : `Ziel ${formatHz(target)}`}
        </p>
      </div>
      <div className="needle" aria-hidden="true">
        <div className="needle-zone" />
        {cents != null && <div className="needle-pin" style={{ left: `${pin}%` }} />}
      </div>
      <div className="scale-labels" aria-hidden="true">
        <span>−50</span>
        <span>0</span>
        <span>+50</span>
      </div>
      <div className="meter" aria-hidden="true">
        <span style={{ width: `${level}%` }} />
      </div>
      <p className="live" aria-live="polite">
        {live}
      </p>
      {tunedNote && <p className="banner">{tunedNote}</p>}
      <div className="actions">
        <button type="button" className="primary wide" aria-pressed={mic.listening} onClick={mic.toggle}>
          {mic.listening ? 'Mikrofon aus' : 'Mikrofon an'}
        </button>
      </div>
      <button
        type="button"
        className={`check${settings.autoTune ? ' on' : ''}`}
        aria-pressed={settings.autoTune}
        onClick={() => updateSettings({ autoTune: !settings.autoTune })}
      >
        <span className="box" aria-hidden="true" />
        Weiter zur nächsten Saite, sobald sie stimmt
      </button>
      <p className="sub">
        {profile === 'chris'
          ? 'E-Gitarre: leise am Verstärker, oder die Saite unplugged anschlagen. Das Mikro soll die Saite hören, nicht den Lautsprecher.'
          : 'Halt das Handy nah an den Korpus, aber nicht auf die Saiten. Nylonsaiten sind leiser, ein ruhiger Raum hilft.'}
      </p>
      <p className="sub">{micMessage(mic.error, idle)}</p>
    </section>
  )
}

function nearestOpenString(freq: number | null, clarity: number, rms: number): number | null {
  if (freq == null || clarity < 0.62 || rms < 0.012) return null
  let best = 0
  let bestAbs = Infinity
  for (let index = 0; index < OPEN_MIDI.length; index++) {
    const targetFreq = midiToFreq(OPEN_MIDI[index])
    const folded = foldTowardTarget(freq, targetFreq)
    const delta = Math.abs(centsBetween(folded, targetFreq))
    if (delta < bestAbs) {
      best = index
      bestAbs = delta
    }
  }
  return bestAbs <= 100 ? best : null
}
