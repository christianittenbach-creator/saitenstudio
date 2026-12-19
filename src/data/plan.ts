import type { ChordId } from './chords.ts'
import type { ProfileId } from '../lib/profiles.ts'

export type PlanStep = {
  id: string
  text: string
  textFor?: Record<ProfileId, string>
}

export type PlanWeek = {
  week: number
  title: string
  steps: readonly PlanStep[]
}

export const PLAN: readonly PlanWeek[] = [
  {
    week: 1,
    title: 'Ankommen',
    steps: [
      { id: 'w1-daily', text: 'Täglich 3 Minuten stimmen und die Finger lockern.' },
      { id: 'w1-chords', text: 'Em, Am und E greifen. Jede Saite einzeln anhören: klingt sie klar?' },
      { id: 'w1-change', text: 'Wechsel Em – Am langsam, etwa 8 Sekunden pro Akkord.' },
    ],
  },
  {
    week: 2,
    title: 'Mehr Griffe',
    steps: [
      { id: 'w2-chords', text: 'A, D und C dazu nehmen.' },
      { id: 'w2-amc', text: 'Wechsel Am – C üben.' },
      { id: 'w2-ad', text: 'Wechsel A – D üben.' },
      { id: 'w2-rest', text: 'Nach etwa 10 Minuten Pause. Die Hornhaut kommt von allein.' },
    ],
  },
  {
    week: 3,
    title: 'Die große Folge',
    steps: [
      { id: 'w3-g', text: 'G greifen, alle sechs Saiten. Die Finger brauchen ein paar Tage.' },
      { id: 'w3-loop', text: 'Folge G – D – Em – C, Richtung 4 Sekunden pro Akkord.' },
      { id: 'w3-f', text: 'F (leicht) lernen: nur die vier hohen Saiten, kein Barré.' },
    ],
  },
  {
    week: 4,
    title: 'Anschlag und Songs',
    steps: [
      { id: 'w4-strum', text: 'Anschlag „Klassiker“ bei 60 bis 70 BPM.' },
      { id: 'w4-loop', text: 'Den Klassiker über G – D – Em – C spielen.' },
      { id: 'w4-shared', text: 'Gemeinsamer Song: Am – F (leicht) – C – G.' },
      {
        id: 'w4-wish',
        text: 'Dein Wunschsong.',
        textFor: {
          chris: 'Wunschsong: Top-Gun-Bausteine oder die ruhige Ballade.',
          juli: 'Wunschsong: SOPHIA „Wie ein Mädchen“ im Wechsel-Trainer.',
        },
      },
    ],
  },
]

export function stepLabel(step: PlanStep, profile: ProfileId): string {
  return step.textFor?.[profile] ?? step.text
}

export function recommendedWeek(checks: Record<string, boolean>): number {
  for (const week of PLAN) {
    if (week.steps.some((step) => !checks[step.id])) return week.week
  }
  return 4
}

export function nextStep(
  checks: Record<string, boolean>,
  profile: ProfileId,
): { week: number; text: string } | null {
  for (const week of PLAN) {
    for (const step of week.steps) {
      if (!checks[step.id]) return { week: week.week, text: stepLabel(step, profile) }
    }
  }
  return null
}

export function suggestedChord(checks: Record<string, boolean>): ChordId {
  if (!checks['w1-chords']) return 'Em'
  if (!checks['w2-chords']) return 'C'
  if (!checks['w3-g']) return 'G'
  if (!checks['w3-f']) return 'Fleicht'
  return 'Fleicht'
}

export type Phase = {
  id: string
  short: string
  label: string
  seconds: number
  hint: string
  tab: 'tune' | 'practice' | 'goals'
  pane?: 'changes' | 'songs'
}

export const PHASES: readonly Phase[] = [
  {
    id: 'tune',
    short: 'Stimmen',
    label: 'Stimmen & lockern',
    seconds: 180,
    hint: 'Saiten prüfen, Finger locker kreisen, jede leere Saite einmal klar hören.',
    tab: 'tune',
  },
  {
    id: 'hands',
    short: 'Griffe',
    label: 'Griffe & Wechsel',
    seconds: 420,
    hint: 'Ein Griff nach dem anderen. Lieber langsam und klar als schnell und matschig.',
    tab: 'practice',
    pane: 'changes',
  },
  {
    id: 'song',
    short: 'Song',
    label: 'Anschlag oder Song',
    seconds: 300,
    hint: 'Metronom an, ein Muster, oder direkt einen Song aus den Zielen.',
    tab: 'goals',
    pane: 'songs',
  },
]

export function formatTime(seconds: number): string {
  const total = Math.max(0, Math.ceil(seconds))
  const minutes = Math.floor(total / 60)
  const rest = total % 60
  return `${minutes}:${String(rest).padStart(2, '0')}`
}

export function todayISO(date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function addDaysISO(iso: string, days: number): string {
  const [year, month, day] = iso.split('-').map(Number)
  const date = new Date(year, (month ?? 1) - 1, day ?? 1)
  date.setDate(date.getDate() + days)
  return todayISO(date)
}

export type Streak = { count: number; last: string; best: number }

export function effectiveStreak(streak: Streak, today = todayISO()): number {
  if (!streak.last) return 0
  if (streak.last === today || streak.last === addDaysISO(today, -1)) return streak.count
  return 0
}

export function practicedToday(streak: Streak, today = todayISO()): boolean {
  return streak.last === today
}

export type Badge = { id: string; label: string; need: number }

export const BADGES: readonly Badge[] = [
  { id: 'funke', label: 'Erster Funke', need: 1 },
  { id: 'dran', label: 'Dranbleiben', need: 3 },
  { id: 'woche', label: 'Wochenflamme', need: 7 },
  { id: 'zwei', label: 'Zwei Wochen', need: 14 },
]
