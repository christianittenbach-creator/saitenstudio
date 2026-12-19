import { OPEN_MIDI } from '../lib/music.ts'

export type ChordId =
  | 'Em'
  | 'Am'
  | 'C'
  | 'G'
  | 'D'
  | 'E'
  | 'A'
  | 'Fleicht'
  | 'Dm'
  | 'Em7'
  | 'Fmaj7'

export type ChordGroup = 'basic' | 'easy-f' | 'bonus'

export type Chord = {
  id: ChordId
  name: string
  short: string
  ring: string
  group: ChordGroup
  frets: readonly number[]
  fingers: readonly number[]
  tip: string
}

export const CHORDS: readonly Chord[] = [
  {
    id: 'Em',
    name: 'Em',
    short: 'Em',
    ring: 'Em',
    group: 'basic',
    frets: [0, 2, 2, 0, 0, 0],
    fingers: [0, 2, 3, 0, 0, 0],
    tip: 'Der leichteste Einstieg: nur zwei Finger, alle sechs Saiten klingen.',
  },
  {
    id: 'Am',
    name: 'Am',
    short: 'Am',
    ring: 'Am',
    group: 'basic',
    frets: [-1, 0, 2, 2, 1, 0],
    fingers: [0, 0, 2, 3, 1, 0],
    tip: 'Die tiefe E-Saite nicht anschlagen. Finger 1 liegt auf der H-Saite.',
  },
  {
    id: 'C',
    name: 'C',
    short: 'C',
    ring: 'C',
    group: 'basic',
    frets: [-1, 3, 2, 0, 1, 0],
    fingers: [0, 3, 2, 0, 1, 0],
    tip: 'Fingertreppe: Finger 1, 2, 3 von oben nach unten. Tiefe E-Saite weglassen.',
  },
  {
    id: 'G',
    name: 'G',
    short: 'G',
    ring: 'G',
    group: 'basic',
    frets: [3, 2, 0, 0, 0, 3],
    fingers: [2, 1, 0, 0, 0, 3],
    tip: 'Alle sechs Saiten. Die Finger 2 und 3 spannen weit, das braucht ein paar Tage.',
  },
  {
    id: 'D',
    name: 'D',
    short: 'D',
    ring: 'D',
    group: 'basic',
    frets: [-1, -1, 0, 2, 3, 2],
    fingers: [0, 0, 0, 1, 3, 2],
    tip: 'Nur die vier hohen Saiten anschlagen. Die Finger bilden ein kleines Dreieck.',
  },
  {
    id: 'E',
    name: 'E',
    short: 'E',
    ring: 'E',
    group: 'basic',
    frets: [0, 2, 2, 1, 0, 0],
    fingers: [0, 2, 3, 1, 0, 0],
    tip: 'Wie Em, nur mit Finger 1 auf der G-Saite. Alle sechs Saiten klingen.',
  },
  {
    id: 'A',
    name: 'A',
    short: 'A',
    ring: 'A',
    group: 'basic',
    frets: [-1, 0, 2, 2, 2, 0],
    fingers: [0, 0, 1, 2, 3, 0],
    tip: 'Drei Finger nebeneinander im zweiten Bund. Tiefe E-Saite weglassen.',
  },
  {
    id: 'Fleicht',
    name: 'F (leicht)',
    short: 'F leicht',
    ring: 'F',
    group: 'easy-f',
    frets: [-1, -1, 3, 2, 1, 0],
    fingers: [0, 0, 3, 2, 1, 0],
    tip: 'Die beiden tiefen Saiten nicht anschlagen. Das ist der Einstieg, bevor später ein voller Barré kommt: Finger 1 auf der H-Saite, 2 auf G, 3 auf D, die hohe e bleibt leer. Dadurch klingt ein weiches F mit zusätzlichem E, also Fmaj7. Wer ein klareres F will, legt die hohe e zusätzlich in den 1. Bund.',
  },
  {
    id: 'Dm',
    name: 'Dm',
    short: 'Dm',
    ring: 'Dm',
    group: 'bonus',
    frets: [-1, -1, 0, 2, 3, 1],
    fingers: [0, 0, 0, 2, 3, 1],
    tip: 'Bonus, wenn die Basis sitzt. Finger 1 auf der hohen e, 2 auf G, 3 auf H. Nur die vier hohen Saiten.',
  },
  {
    id: 'Em7',
    name: 'Em7',
    short: 'Em7',
    ring: 'Em7',
    group: 'bonus',
    frets: [0, 2, 0, 0, 0, 0],
    fingers: [0, 1, 0, 0, 0, 0],
    tip: 'Bonus: noch weicher als Em. Ein Finger auf der A-Saite im 2. Bund, alle Saiten anschlagen.',
  },
  {
    id: 'Fmaj7',
    name: 'Fmaj7',
    short: 'Fmaj7',
    ring: 'FΔ',
    group: 'bonus',
    frets: [-1, -1, 3, 2, 1, 0],
    fingers: [0, 0, 3, 2, 1, 0],
    tip: 'Derselbe Griff wie F (leicht). Die leere hohe e macht aus dem F ein Fmaj7. Du kannst ihn schon.',
  },
]

export const CHORD_MAP: Record<ChordId, Chord> = Object.fromEntries(
  CHORDS.map((chord) => [chord.id, chord]),
) as Record<ChordId, Chord>

export function chordPitchClasses(frets: readonly number[]): number[] {
  const out: number[] = []
  const seen = new Set<number>()
  frets.forEach((fret, index) => {
    if (fret < 0) return
    const pc = (OPEN_MIDI[index] + fret) % 12
    if (!seen.has(pc)) {
      seen.add(pc)
      out.push(pc)
    }
  })
  return out
}

export function isChordId(value: string): value is ChordId {
  return value in CHORD_MAP
}
