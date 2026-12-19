export const STRING_NAMES = ['E', 'A', 'D', 'G', 'H', 'e'] as const
export const STRING_HINTS = [
  'E · Saite 6, die dickste',
  'A · Saite 5',
  'D · Saite 4',
  'G · Saite 3',
  'H · Saite 2',
  'e · Saite 1, die dünnste',
] as const

/** MIDI-Noten der leeren Saiten, von tief nach hoch. */
export const OPEN_MIDI = [40, 45, 50, 55, 59, 64] as const

const NOTE_DE = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'B', 'H'] as const

export const CENTS_IN_TUNE = 5
export const CENTS_HIT = 35

export function midiToFreq(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12)
}

export function freqToMidi(freq: number): number {
  return 69 + 12 * Math.log2(freq / 440)
}

export function noteName(midi: number): string {
  const rounded = Math.round(midi)
  const name = NOTE_DE[((rounded % 12) + 12) % 12]
  const octave = Math.floor(rounded / 12) - 1
  return `${name}${octave}`
}

export function pitchClassName(pc: number): string {
  return NOTE_DE[((pc % 12) + 12) % 12]
}

export function stringFretMidi(stringIndex: number, fret: number): number {
  return OPEN_MIDI[stringIndex] + fret
}

export function centsBetween(freq: number, target: number): number {
  if (!(freq > 0) || !(target > 0)) return 0
  return 1200 * Math.log2(freq / target)
}

/**
 * Handy-Mikrofone hören bei tiefen Saiten oft die Oktave statt des Grundtons.
 * Liegt ein Teilton deutlich näher an der Zieltonhöhe, rechnen wir auf den Grundton zurück.
 */
export function foldTowardTarget(freq: number, target: number): number {
  if (!(freq > 0) || !(target > 0)) return freq
  let best = freq
  let bestAbs = Math.abs(centsBetween(freq, target))
  const candidates = [freq]
  for (const n of [2, 3, 4, 5]) {
    candidates.push(freq / n, freq * n)
  }
  for (const candidate of candidates) {
    if (candidate < 55 || candidate > 1400) continue
    const distance = Math.abs(centsBetween(candidate, target))
    if (distance + 12 < bestAbs && distance < 180) {
      best = candidate
      bestAbs = distance
    }
  }
  return best
}

export function formatHz(hz: number): string {
  return `${new Intl.NumberFormat('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(hz)} Hz`
}

export function formatCents(cents: number): string {
  const rounded = Math.round(cents)
  const abs = Math.abs(rounded)
  if (rounded > 0) return `+${abs} Cent`
  if (rounded < 0) return `−${abs} Cent`
  return '0 Cent'
}

export function rmsOf(samples: Float32Array): number {
  let sum = 0
  for (let i = 0; i < samples.length; i++) sum += samples[i] * samples[i]
  return Math.sqrt(sum / samples.length)
}

export type FretKind = 'silence' | 'unclear' | 'hit' | 'flat' | 'sharp' | 'wrong-fret' | 'other'

export type FretJudgement = {
  kind: FretKind
  heard: string
  heardFret: number | null
  cents: number | null
}

export function judgeFret(
  freq: number | null,
  clarity: number,
  rms: number,
  stringIndex: number,
  fret: number,
): FretJudgement {
  if (freq == null || rms < 0.01) {
    return { kind: 'silence', heard: '', heardFret: null, cents: null }
  }
  if (clarity < 0.64) {
    return { kind: 'unclear', heard: '', heardFret: null, cents: null }
  }
  const targetFreq = midiToFreq(stringFretMidi(stringIndex, fret))
  const folded = foldTowardTarget(freq, targetFreq)
  const cents = centsBetween(folded, targetFreq)
  const heardMidi = Math.round(freqToMidi(folded))
  const heard = noteName(heardMidi)
  const guessed = Math.round(freqToMidi(folded) - OPEN_MIDI[stringIndex])
  const guessedFreq = midiToFreq(OPEN_MIDI[stringIndex] + guessed)
  const nearGuess =
    guessed >= 0 &&
    guessed <= 18 &&
    Math.abs(centsBetween(folded, guessedFreq)) <= 50

  if (Math.abs(cents) <= CENTS_HIT) {
    return { kind: 'hit', heard, heardFret: fret, cents }
  }
  if (guessed === fret && cents < 0) return { kind: 'flat', heard, heardFret: fret, cents }
  if (guessed === fret && cents > 0) return { kind: 'sharp', heard, heardFret: fret, cents }
  if (nearGuess) return { kind: 'wrong-fret', heard, heardFret: guessed, cents }
  return { kind: 'other', heard, heardFret: null, cents }
}

export function judgeMessage(judgement: FretJudgement): string {
  switch (judgement.kind) {
    case 'silence':
      return 'Ich höre noch nichts. Schlag die Saite ruhig an.'
    case 'unclear':
      return 'Da schwingt etwas, aber noch zu unklar.'
    case 'hit':
      return 'Sitzt.'
    case 'flat':
      return 'Zu tief.'
    case 'sharp':
      return 'Zu hoch.'
    case 'wrong-fret':
      return `Falscher Bund. Gehört: Bund ${judgement.heardFret}.`
    case 'other':
      return `Anderer Ton. Gehört: ${judgement.heard}.`
  }
}
