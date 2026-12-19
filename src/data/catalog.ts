import { CHORDS } from './chords.ts'
import { PROGRESSIONS } from './practice.ts'
import { SONGS } from './songs.ts'

export type CatalogItem = { key: string; label: string }
export type CatalogGroup = { id: string; title: string; items: CatalogItem[] }

const TONES: CatalogItem[] = [
  { key: 'ton:leer', label: 'Eine Saite: Leere Saite' },
  { key: 'ton:treppe', label: 'Eine Saite: Fingertreppe' },
  { key: 'ton:pendel', label: 'Eine Saite: Pendel 5–7' },
  { key: 'ton:oktave', label: 'Eine Saite: Oktave 0–12' },
  { key: 'ton:zwei-leer', label: 'Zwei Saiten: Beide leer' },
  { key: 'ton:zwei-bund', label: 'Zwei Saiten: Gleicher Bund' },
  { key: 'ton:zwei-pendel', label: 'Zwei Saiten: Pendel 5–7' },
  { key: 'ton:zwei-sprung', label: 'Zwei Saiten: Sprung 0–7' },
  { key: 'ton:nem', label: 'Nothing Else Matters · Intro' },
  { key: 'ton:tg1', label: 'Top Gun · Baustein 1' },
  { key: 'ton:tg2', label: 'Top Gun · Baustein 2' },
  { key: 'ton:tg3', label: 'Top Gun · Baustein 3' },
]

export function progressCatalog(): CatalogGroup[] {
  return [
    {
      id: 'akkorde',
      title: 'Akkorde',
      items: CHORDS.map((chord) => ({ key: `akkord:${chord.id}`, label: chord.name })),
    },
    {
      id: 'wechsel',
      title: 'Wechsel',
      items: PROGRESSIONS.map((progression) => ({
        key: `wechsel:${progression.id}`,
        label: progression.name,
      })),
    },
    { id: 'toene', title: 'Töne', items: TONES },
    {
      id: 'songs',
      title: 'Songs',
      items: SONGS.map((song) => ({ key: `song:${song.id}`, label: `${song.artist}: ${song.title}` })),
    },
  ]
}

export function catalogCount(progress: Record<string, number>): { sat: number; total: number } {
  const items = progressCatalog().flatMap((group) => group.items)
  const sat = items.filter((item) => progress[item.key] === 2).length
  return { sat, total: items.length }
}
