import { CHORD_MAP, type ChordId } from './chords.ts'

export type Strum = 'D' | 'U' | ''

export type Pattern = {
  id: string
  name: string
  steps: readonly Strum[]
  info: string
}

export const BEAT_LABELS = ['1', '&', '2', '&', '3', '&', '4', '&'] as const

export const PATTERNS: readonly Pattern[] = [
  {
    id: 'beats',
    name: 'Nur Schläge',
    steps: ['D', '', 'D', '', 'D', '', 'D', ''],
    info: 'Ein Abschlag pro Schlag. Zum Einstieg und für Akkordwechsel.',
  },
  {
    id: 'classic',
    name: 'Klassiker',
    steps: ['D', '', 'D', 'U', '', 'U', 'D', 'U'],
    info: 'Der Lagerfeuer-Klassiker: runter, runter-hoch, hoch-runter-hoch. Die Hand schwingt immer durch.',
  },
  {
    id: 'eighths',
    name: 'Achtel',
    steps: ['D', 'U', 'D', 'U', 'D', 'U', 'D', 'U'],
    info: 'Immer runter-hoch im Wechsel. Die Hand bewegt sich gleichmäßig, du triffst nur manchmal die Saiten.',
  },
  {
    id: 'calm',
    name: 'Ruhig',
    steps: ['D', '', '', 'U', 'D', '', '', 'U'],
    info: 'Zwei Abschläge pro Takt, dazwischen ein leichtes Hoch. Gut für Balladen.',
  },
]

export const PATTERN_MAP: Record<string, Pattern> = Object.fromEntries(
  PATTERNS.map((pattern) => [pattern.id, pattern]),
)

export type Progression = {
  id: string
  name: string
  chords: readonly ChordId[]
  group: string
  hint: string
}

export const PROGRESSIONS: readonly Progression[] = [
  {
    id: 'physical',
    name: 'Am – F (leicht) – C – G',
    chords: ['Am', 'Fleicht', 'C', 'G'],
    group: 'Gemeinsam',
    hint: '80er-Pop-Vibe, gefällt euch beiden – drei Grundakkorde plus F leicht. Dieselbe Folge wie Physical und Wie ein Mädchen.',
  },
  {
    id: 'pop-f',
    name: 'C – G – Am – F (leicht)',
    chords: ['C', 'G', 'Am', 'Fleicht'],
    group: 'Pop',
    hint: 'Moderne Pop-Schleife mit F (leicht). Oft in Songs à la Taylor Swift, sobald der neue Griff mitläuft.',
  },
  {
    id: 'pop-power',
    name: 'Am – C – G – D',
    chords: ['Am', 'C', 'G', 'D'],
    group: 'Pop',
    hint: 'Kurze, treibende Schleife. So fühlen sich viele aktuelle Pop-Refrains an, auch bei Blackpink.',
  },
  {
    id: 'gdec',
    name: 'G – D – Em – C',
    chords: ['G', 'D', 'Em', 'C'],
    group: 'Grundlagen',
    hint: 'Die Folge aus Woche 3 und 4. Dieselbe Schleife trägt unzählige Pop-Songs, auch viele von Taylor Swift.',
  },
  {
    id: 'cgam',
    name: 'C – G – Am – Em',
    chords: ['C', 'G', 'Am', 'Em'],
    group: 'Grundlagen',
    hint: 'Vier vertraute Griffe im Kreis. Gut, wenn G schon mit darf.',
  },
  {
    id: 'emam',
    name: 'Em – Am',
    chords: ['Em', 'Am'],
    group: 'Grundlagen',
    hint: 'Der erste Wechsel. Lieber acht Sekunden und sauber als schnell und matschig.',
  },
  {
    id: 'amc',
    name: 'Am – C',
    chords: ['Am', 'C'],
    group: 'Grundlagen',
    hint: 'Woche 2: zwei Griffe, die sich die Finger fast teilen.',
  },
  {
    id: 'ad',
    name: 'A – D',
    chords: ['A', 'D'],
    group: 'Grundlagen',
    hint: 'Woche 2: die tiefe E bleibt still, die hohen Saiten wechseln.',
  },
  {
    id: 'adea',
    name: 'A – D – E – A',
    chords: ['A', 'D', 'E', 'A'],
    group: 'Grundlagen',
    hint: 'Eine klare Rock-Folge. Kurz anschlagen, die leeren Saiten mitklingen lassen.',
  },
  {
    id: 'ballad',
    name: 'Em – D – C – G',
    chords: ['Em', 'D', 'C', 'G'],
    group: 'Rock',
    hint: 'Langsam und mit Luft. Übung auf dem Weg zu ruhigen Rockballaden, kein fertiges Arrangement.',
  },
]

export const PROGRESSION_MAP: Record<string, Progression> = Object.fromEntries(
  PROGRESSIONS.map((progression) => [progression.id, progression]),
)

export type MelodyNote = { string: number; fret: number }

export type OneExercise = {
  id: string
  name: string
  frets: readonly number[]
  info: string
}

export const ONE_EXERCISES: readonly OneExercise[] = [
  {
    id: 'leer',
    name: 'Leere Saite',
    frets: [0, 0, 0, 0, 0, 0, 0, 0],
    info: 'Achtmal die leere Saite. Gleichmäßig, ohne zu hetzen.',
  },
  {
    id: 'treppe',
    name: 'Fingertreppe',
    frets: [1, 2, 3, 4, 3, 2, 1, 0],
    info: 'Bund für Bund hoch und wieder runter. Ein Finger nach dem anderen.',
  },
  {
    id: 'pendel',
    name: 'Pendel 5–7',
    frets: [5, 5, 7, 7, 5, 5, 7, 5],
    info: 'Zwei Bünde im Wechsel. Gut für den kleinen Finger.',
  },
  {
    id: 'oktave',
    name: 'Oktave 0–12',
    frets: [0, 0, 12, 12, 0, 0, 12, 12],
    info: 'Leere Saite und derselbe Ton zwölf Bünde höher.',
  },
]

export type TwoExercise = { id: string; name: string; info: string }

export const TWO_EXERCISES: readonly TwoExercise[] = [
  {
    id: 'leer',
    name: 'Beide leer',
    info: 'Die beiden Saiten im Wechsel, beide leer. Erst der Klang, dann der Takt.',
  },
  {
    id: 'bund',
    name: 'Gleicher Bund',
    info: 'Beide Saiten im selben Bund, von 0 bis 3. Eine kleine Leiter über zwei Saiten.',
  },
  {
    id: 'pendel',
    name: 'Pendel 5–7',
    info: 'Bund 5 und 7, abwechselnd auf beiden Saiten.',
  },
  {
    id: 'sprung',
    name: 'Sprung 0–7',
    info: 'Leere Saite und ein Sprung in den 7. Bund. Langsam zielen.',
  },
]

export const STRING_PAIRS = [
  { a: 5, b: 4, label: 'e + H' },
  { a: 4, b: 3, label: 'H + G' },
  { a: 3, b: 2, label: 'G + D' },
  { a: 2, b: 1, label: 'D + A' },
  { a: 1, b: 0, label: 'A + E' },
] as const

export type FixedMelody = {
  id: string
  title: string
  info: string
  notes: readonly MelodyNote[]
  progressKey: string
}

const note = (string: number, fret: number): MelodyNote => ({ string, fret })

export const FIXED_MELODIES: Record<string, FixedMelody> = {
  nem: {
    id: 'nem',
    title: 'Nothing Else Matters · Intro',
    info: 'Offene Leersaiten-Folge: tiefe E, G, H, hohe e, zurück über H und G. Alles Bund 0. Zupfen, nicht schlagen.',
    notes: [note(0, 0), note(3, 0), note(4, 0), note(5, 0), note(4, 0), note(3, 0)],
    progressKey: 'ton:nem',
  },
  tg1: {
    id: 'tg1',
    title: 'Top Gun · Baustein 1',
    info: 'Vereinfachter Übungsbaustein nur auf der hohen e-Saite. Keine offizielle Transkription, sondern eine kurze Treppe zum Intro.',
    notes: [7, 7, 8, 7, 5, 7, 5, 3].map((fret) => note(5, fret)),
    progressKey: 'ton:tg1',
  },
  tg2: {
    id: 'tg2',
    title: 'Top Gun · Baustein 2',
    info: 'Die H-Saite antwortet. Wieder ein vereinfachter Baustein, kein offizielles Tab.',
    notes: [8, 8, 10, 8, 7, 8, 5, 5].map((fret) => note(4, fret)),
    progressKey: 'ton:tg2',
  },
  tg3: {
    id: 'tg3',
    title: 'Top Gun · Baustein 3',
    info: 'Kurzer Bogen über e und H. Vereinfacht, damit der Saitenwechsel sitzt.',
    notes: [
      note(5, 7),
      note(4, 8),
      note(5, 7),
      note(4, 5),
      note(5, 5),
      note(4, 7),
      note(5, 3),
      note(4, 5),
    ],
    progressKey: 'ton:tg3',
  },
}

export type NoteSource =
  | { kind: 'one'; id: string }
  | { kind: 'two'; id: string }
  | { kind: 'fixed'; id: string }
  | { kind: 'custom'; notes: MelodyNote[] }

export function twoStringNotes(id: string, stringA: number, stringB: number): MelodyNote[] {
  const alt = (pairs: readonly (readonly [number, number])[]) =>
    pairs.flatMap(([a, b]) => [note(stringA, a), note(stringB, b)])
  switch (id) {
    case 'leer':
      return alt([
        [0, 0],
        [0, 0],
        [0, 0],
        [0, 0],
      ])
    case 'bund':
      return alt([
        [0, 0],
        [1, 1],
        [2, 2],
        [3, 3],
      ])
    case 'pendel':
      return alt([
        [5, 5],
        [7, 7],
        [5, 5],
        [7, 5],
      ])
    case 'sprung':
      return alt([
        [0, 0],
        [7, 7],
        [0, 0],
        [7, 0],
      ])
    default:
      return alt([
        [0, 0],
        [0, 0],
        [0, 0],
        [0, 0],
      ])
  }
}

export function notesFor(source: NoteSource, stringA: number, stringB: number): MelodyNote[] {
  if (source.kind === 'one') {
    const exercise = ONE_EXERCISES.find((item) => item.id === source.id) ?? ONE_EXERCISES[1]
    return exercise.frets.map((fret) => note(stringA, fret))
  }
  if (source.kind === 'two') return twoStringNotes(source.id, stringA, stringB)
  if (source.kind === 'fixed') return [...(FIXED_MELODIES[source.id]?.notes ?? [])]
  return source.notes
}

export function sourceTitle(source: NoteSource): string {
  if (source.kind === 'one') return ONE_EXERCISES.find((item) => item.id === source.id)?.name ?? 'Übung'
  if (source.kind === 'two') return TWO_EXERCISES.find((item) => item.id === source.id)?.name ?? 'Zwei Saiten'
  if (source.kind === 'fixed') return FIXED_MELODIES[source.id]?.title ?? 'Folge'
  return 'Eigene Folge'
}

export function sourceInfo(source: NoteSource): string {
  if (source.kind === 'one') return ONE_EXERCISES.find((item) => item.id === source.id)?.info ?? ''
  if (source.kind === 'two') return TWO_EXERCISES.find((item) => item.id === source.id)?.info ?? ''
  if (source.kind === 'fixed') return FIXED_MELODIES[source.id]?.info ?? ''
  return 'Deine Bundzahlen. Bei zwei Saiten wechselt jeder Ton die Saite, wenn du nur Zahlen schreibst.'
}

export function progressKeyFor(source: NoteSource): string | null {
  if (source.kind === 'one') return `ton:${source.id}`
  if (source.kind === 'two') return `ton:zwei-${source.id}`
  if (source.kind === 'fixed') return FIXED_MELODIES[source.id]?.progressKey ?? null
  return null
}

export function songKeyFor(source: NoteSource): string | null {
  if (source.kind !== 'fixed') return null
  if (source.id === 'nem') return 'song:nem'
  if (source.id === 'tg1' || source.id === 'tg2' || source.id === 'tg3') return 'song:topgun'
  return null
}

const STRING_INDEX: Record<string, number> = {
  E: 0,
  e: 5,
  A: 1,
  a: 1,
  D: 2,
  d: 2,
  G: 3,
  g: 3,
  H: 4,
  h: 4,
  B: 4,
  b: 4,
}

export function parseCustom(
  text: string,
  mode: '1' | '2',
  stringA: number,
  stringB: number,
): { notes: MelodyNote[] } | { error: string } {
  const raw = text.trim()
  if (!raw) return { error: 'Gib erst ein paar Bundzahlen ein.' }
  const tokens = raw.split(/[\s,;]+/).filter(Boolean)
  if (tokens.length < 1 || tokens.length > 16) {
    return { error: 'Nur 1 bis 16 Töne, bitte.' }
  }
  const hasLetter = tokens.some((token) => /[A-Za-zÄÖÜäöü]/.test(token))
  const notes: MelodyNote[] = []
  if (hasLetter) {
    for (const token of tokens) {
      const match = /^([EAHGDBeahgdb])(\d{1,2})$/.exec(token)
      if (!match) {
        return { error: 'Mit Saiten so schreiben: e3 H5 e7. Bund 0 bis 15. E ist die tiefe, e die hohe.' }
      }
      const stringIndex = STRING_INDEX[match[1]]
      const fret = Number(match[2])
      if (stringIndex == null || fret > 15) {
        return { error: 'Nur Bünde von 0 bis 15. E ist die tiefe Saite, e die hohe.' }
      }
      notes.push(note(stringIndex, fret))
    }
    return { notes }
  }
  for (let i = 0; i < tokens.length; i++) {
    if (!/^\d{1,2}$/.test(tokens[i]) || Number(tokens[i]) > 15) {
      return { error: 'Nur Bundzahlen von 0 bis 15, mit Leerzeichen getrennt.' }
    }
    const fret = Number(tokens[i])
    const stringIndex = mode === '1' ? stringA : i % 2 === 0 ? stringA : stringB
    notes.push(note(stringIndex, fret))
  }
  return { notes }
}

export function chordsOf(settings: { progressionId: string; customChords: readonly ChordId[] }): ChordId[] {
  if (settings.progressionId === 'custom') return [...settings.customChords]
  return [...(PROGRESSION_MAP[settings.progressionId]?.chords ?? PROGRESSIONS[0].chords)]
}

export function soundingFrets(chordId: ChordId): number[] {
  return [...CHORD_MAP[chordId].frets]
}
