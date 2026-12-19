import { chordPitchClasses, CHORD_MAP } from '../src/data/chords.ts'
import { FIXED_MELODIES } from '../src/data/practice.ts'
import { analyzePitch } from '../src/audio/pitch.ts'
import {
  centsBetween,
  foldTowardTarget,
  judgeFret,
  midiToFreq,
  OPEN_MIDI,
} from '../src/lib/music.ts'

function sine(freq: number, sampleRate: number, length: number): Float32Array {
  const data = new Float32Array(length)
  for (let i = 0; i < length; i++) {
    data[i] = 0.45 * Math.sin((2 * Math.PI * freq * i) / sampleRate)
  }
  return data
}

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message)
}

const sampleRate = 48000
const length = 8192
const targets = [82.41, 110, 146.83, 196, 246.94, 329.63, 440, 493.88]
for (const freq of targets) {
  const started = performance.now()
  const detected = analyzePitch(sine(freq, sampleRate, length), sampleRate)
  const elapsed = performance.now() - started
  assert(detected != null, `keine Tonhöhe bei ${freq} Hz`)
  const error = Math.abs((detected?.freq ?? 0) - freq)
  assert(error < 1.5, `${freq} Hz erkannt als ${detected?.freq} (Abweichung ${error})`)
  assert((detected?.clarity ?? 0) > 0.8, `Klarheit zu niedrig bei ${freq}: ${detected?.clarity}`)
  assert(elapsed < 80, `Erkennung zu langsam: ${elapsed.toFixed(1)} ms`)
}

assert(analyzePitch(new Float32Array(length), sampleRate) == null, 'Stille sollte leer bleiben')

const lowE = midiToFreq(OPEN_MIDI[0])
const folded = foldTowardTarget(lowE * 2, lowE)
assert(Math.abs(centsBetween(folded, lowE)) < 5, 'Oktave sollte auf die tiefe E zurückfallen')

const hit = judgeFret(midiToFreq(OPEN_MIDI[5] + 7), 0.9, 0.05, 5, 7)
assert(hit.kind === 'hit', `Treffer erwartet, war ${hit.kind}`)
const flat = judgeFret(midiToFreq(OPEN_MIDI[5] + 7) * 2 ** (-40 / 1200), 0.9, 0.05, 5, 7)
assert(flat.kind === 'flat' || flat.kind === 'wrong-fret', `zu tief erwartet, war ${flat.kind}`)
const wrong = judgeFret(midiToFreq(OPEN_MIDI[5] + 5), 0.9, 0.05, 5, 7)
assert(wrong.kind === 'wrong-fret', `falscher Bund erwartet, war ${wrong.kind}`)

const easyF = chordPitchClasses(CHORD_MAP.Fleicht.frets)
assert(easyF.join(',') === '5,9,0,4', `F leicht sollte F A C E sein, war ${easyF.join(',')}`)
const em = chordPitchClasses(CHORD_MAP.Em.frets).slice().sort((a, b) => a - b)
assert(em.join(',') === '4,7,11', `Em sollte E G H sein, war ${em.join(',')}`)

const nem = FIXED_MELODIES.nem.notes
assert(nem.length === 6 && nem.every((note) => note.fret === 0), 'NEM-Intro ist nur Bund 0')
assert(nem.map((note) => note.string).join(',') === '0,3,4,5,4,3', 'NEM-Saitenfolge stimmt nicht')

console.log('Tonhöhe, Griff und Nothing-Else-Matters-Folge geprüft.')
