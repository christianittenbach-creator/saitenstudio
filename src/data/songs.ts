import type { ProfileId } from '../lib/profiles.ts'

export type Song = {
  id: string
  artist: string
  title: string
  audiences: readonly ProfileId[]
  badge?: string
  tone?: 'gold' | 'coral' | 'teal' | 'violet'
  emphasis?: 'favorite' | 'shared'
  blurb: string
  tips: readonly string[]
  patternId?: string
  bpm?: number
  bpmHint?: string
  seconds?: number
  progressionId?: string
  melodies?: readonly { id: string; label: string }[]
}

export const SONGS: readonly Song[] = [
  {
    id: 'sophia',
    artist: 'SOPHIA',
    title: 'Wie ein Mädchen',
    audiences: ['juli', 'chris'],
    badge: 'Julis Liebling',
    tone: 'coral',
    emphasis: 'favorite',
    blurb:
      'Intro, Strophe, Refrain und Outro laufen über dieselben vier Akkorde: Am, F (leicht), C und G. Genau die Schleife von Dua Lipas Physical.',
    tips: [
      'Zum Üben einfach ohne Kapodaster starten.',
      'Wenn du später genau zur Aufnahme mitspielen willst: Die steht in c-Moll. Kapodaster in den 3. Bund klemmen, dieselben Griffe lassen.',
      'Anschlagmuster Klassiker: runter, runter-hoch, hoch-runter-hoch.',
    ],
    patternId: 'classic',
    bpm: 72,
    bpmHint: 'Zuerst um 70 BPM, später schneller.',
    seconds: 4,
    progressionId: 'physical',
  },
  {
    id: 'physical',
    artist: 'Dua Lipa',
    title: 'Physical',
    audiences: ['chris', 'juli'],
    badge: 'Gemeinsam',
    tone: 'gold',
    emphasis: 'shared',
    blurb:
      '80er-Pop-Vibe, gefällt euch beiden – drei Grundakkorde plus F leicht. Am, F (leicht), C, G, und von vorn.',
    tips: [
      'Dieselbe Folge wie SOPHIA, Wie ein Mädchen. Einmal lernen, zwei Songs.',
      'Erst langsam im Wechsel-Trainer, bis die Finger den Weg allein finden.',
    ],
    patternId: 'classic',
    bpm: 70,
    bpmHint: 'Übe den Anschlag um 70 BPM. Das Original ist flotter, das kommt später.',
    seconds: 4,
    progressionId: 'physical',
  },
  {
    id: 'gdec',
    artist: 'Lagerfeuer & Pop',
    title: 'G – D – Em – C',
    audiences: ['chris', 'juli'],
    badge: 'Woche 3',
    tone: 'teal',
    blurb:
      'Die Folge aus Woche 3 und 4. Dieselbe Schleife trägt sehr viele Pop-Songs, auch eine Menge von Taylor Swift.',
    tips: ['Wenn die Griffe klar sind, kommt der Anschlag Klassiker darüber.'],
    patternId: 'classic',
    bpm: 66,
    bpmHint: 'Klassiker bei 60 bis 70 BPM.',
    seconds: 4,
    progressionId: 'gdec',
  },
  {
    id: 'pop-f',
    artist: 'Für die Playlist',
    title: 'Pop mit F (leicht)',
    audiences: ['juli', 'chris'],
    badge: 'Mit F',
    tone: 'violet',
    blurb:
      'C, G, Am, F (leicht). Die zweite große Pop-Schleife, diesmal mit dem neuen Griff. Gut, wenn die Basis sitzt und F nicht mehr fremd sein soll.',
    tips: ['Kein bestimmter Songtext. Nur die Griffe, die in aktuellem Pop ständig wiederkommen.'],
    patternId: 'classic',
    bpm: 70,
    bpmHint: 'Klassiker um 70 BPM.',
    seconds: 4,
    progressionId: 'pop-f',
  },
  {
    id: 'blackpink',
    artist: 'Für Julis Playlist',
    title: 'Pop-Power',
    audiences: ['juli'],
    badge: 'Blackpink-Vibe',
    tone: 'coral',
    blurb:
      'Am, C, G, D. Kurz, klar, etwas frecher. So fühlen sich viele aktuelle Pop-Refrains an, auch bei Blackpink. Eine Übungsschleife, kein bestimmter Song.',
    tips: ['Anschlag Achtel, erst langsam. Die Hand schwingt gleichmäßig.'],
    patternId: 'eighths',
    bpm: 76,
    bpmHint: 'Achtel um 76 BPM, später flotter.',
    seconds: 3,
    progressionId: 'pop-power',
  },
  {
    id: 'nem',
    artist: 'Metallica',
    title: 'Nothing Else Matters · Intro',
    audiences: ['chris', 'juli'],
    badge: 'Leersaiten',
    tone: 'gold',
    blurb:
      'Die offene Folge aus dem Intro: tiefe E, G, H, hohe e, zurück über H und G. Alles Bund 0. Zupfen, nicht schlagen.',
    tips: ['Ruhig und gleichmäßig. Erst ohne Metronom, dann im Takt um 60 BPM.'],
    bpm: 60,
    melodies: [{ id: 'nem', label: 'Intro üben' }],
  },
  {
    id: 'topgun',
    artist: 'Top Gun',
    title: 'Anthem · Intro-Bausteine',
    audiences: ['chris'],
    badge: 'Für Chris',
    tone: 'gold',
    blurb:
      'Drei kurze Bausteine auf der hohen e-Saite und der H-Saite. Vereinfacht, damit Lage, Bund und Saitenwechsel sitzen. Kein offizielles Tab, sondern eine schaffbare Treppe zum Intro.',
    tips: ['Jeden Baustein einzeln, erst vorhören, dann selbst. Im Takt erst, wenn die Bünde ohne Suchen kommen.'],
    bpm: 70,
    melodies: [
      { id: 'tg1', label: 'Baustein 1 · e' },
      { id: 'tg2', label: 'Baustein 2 · H' },
      { id: 'tg3', label: 'Baustein 3 · e + H' },
    ],
  },
  {
    id: 'ballad',
    artist: 'Ruhige Rockballade',
    title: 'Em – D – C – G',
    audiences: ['chris'],
    badge: 'Richtung Metallica',
    tone: 'gold',
    blurb:
      'Langsam, mit Luft zwischen den Akkorden. Eine Übung auf dem Weg zu ruhigen Metallica-Stücken. Kein fertiges Arrangement, nur die Griffe, die du dafür brauchst.',
    tips: ['Anschlag Ruhig. Lieber zu langsam als hastig.'],
    patternId: 'calm',
    bpm: 64,
    bpmHint: 'Ruhig um 64 BPM.',
    seconds: 5,
    progressionId: 'ballad',
  },
  {
    id: 'adea',
    artist: 'E-Gitarre',
    title: 'A – D – E – A',
    audiences: ['chris'],
    badge: 'Rock',
    tone: 'gold',
    blurb: 'Eine klare Rock-Folge auf der E-Gitarre. Alle Griffe kennst du aus den Grundlagen. Kurz anschlagen, nicht hetzen.',
    tips: ['Passt zu „Nur Schläge“, später zu Achteln.'],
    patternId: 'beats',
    bpm: 80,
    bpmHint: 'Nur Schläge um 80 BPM.',
    seconds: 3,
    progressionId: 'adea',
  },
]

export const SONG_MAP: Record<string, Song> = Object.fromEntries(SONGS.map((song) => [song.id, song]))

const ORDER: Record<ProfileId, readonly string[]> = {
  juli: ['sophia', 'physical', 'gdec', 'pop-f', 'blackpink', 'nem', 'ballad', 'topgun', 'adea'],
  chris: ['topgun', 'nem', 'ballad', 'physical', 'sophia', 'gdec', 'adea', 'pop-f', 'blackpink'],
}

export function visibleSongs(profile: ProfileId, filter: 'mine' | 'all'): Song[] {
  const ranked = ORDER[profile].map((id) => SONG_MAP[id]).filter((song): song is Song => Boolean(song))
  if (filter === 'all') return ranked
  return ranked.filter((song) => song.audiences.includes(profile))
}
