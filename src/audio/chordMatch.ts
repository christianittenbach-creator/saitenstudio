import { freqToMidi, pitchClassName } from '../lib/music.ts'

export type ChordVerdict = 'quiet' | 'match' | 'close' | 'miss'

export type ChordScore = {
  score: number
  verdict: ChordVerdict
  heard: string[]
}

export function spectrumToChroma(db: Float32Array, sampleRate: number, fftSize: number): Float32Array {
  const chroma = new Float32Array(12)
  const binHz = sampleRate / fftSize
  for (let i = 1; i < db.length; i++) {
    const dbVal = db[i]
    if (dbVal < -78) continue
    const freq = i * binHz
    if (freq < 75 || freq > 2200) continue
    const amp = 10 ** (dbVal / 20)
    const pc = ((Math.round(freqToMidi(freq)) % 12) + 12) % 12
    chroma[pc] += amp
  }
  let max = 0
  for (let i = 0; i < 12; i++) max = Math.max(max, chroma[i])
  if (max > 0) {
    for (let i = 0; i < 12; i++) chroma[i] /= max
  }
  return chroma
}

export function scoreChord(chroma: Float32Array, pitchClasses: readonly number[], rms: number): ChordScore {
  if (rms < 0.012 || pitchClasses.length === 0) {
    return { score: 0, verdict: 'quiet', heard: [] }
  }
  const set = new Set(pitchClasses)
  let on = 0
  let off = 0
  let onCount = 0
  let offCount = 0
  const ranked: { pc: number; value: number }[] = []
  for (let i = 0; i < 12; i++) {
    ranked.push({ pc: i, value: chroma[i] })
    if (set.has(i)) {
      on += chroma[i]
      onCount++
    } else {
      off += chroma[i]
      offCount++
    }
  }
  const meanOn = onCount ? on / onCount : 0
  const meanOff = offCount ? off / offCount : 0
  const score = meanOn - meanOff
  ranked.sort((a, b) => b.value - a.value)
  const heard = ranked
    .filter((entry) => entry.value > 0.42)
    .slice(0, 4)
    .map((entry) => pitchClassName(entry.pc))
  const rootStrong = chroma[pitchClasses[0]] > 0.34
  let verdict: ChordVerdict = 'miss'
  if (score > 0.28 && rootStrong) verdict = 'match'
  else if (score > 0.12) verdict = 'close'
  return { score, verdict, heard }
}

export function verdictLabel(verdict: ChordVerdict): string {
  switch (verdict) {
    case 'quiet':
      return 'Noch zu leise'
    case 'match':
      return 'Klingt passend'
    case 'close':
      return 'Ungefähr in der Richtung'
    case 'miss':
      return 'Noch nicht erkannt'
  }
}
