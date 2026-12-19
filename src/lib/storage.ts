import { isChordId, type ChordId } from '../data/chords.ts'
import { addDaysISO, todayISO, type Streak } from '../data/plan.ts'
import { PATTERN_MAP, PROGRESSION_MAP } from '../data/practice.ts'
import { PROFILES, type ProfileId, type ThemeName } from './profiles.ts'

export type ListenMode = 'wait' | 'beat'
export type StringMode = '1' | '2'
export type DiagramOrient = 'vertical' | 'horizontal'
export type ProgressValue = 0 | 1 | 2

export type Settings = {
  theme: ThemeName
  seconds: number
  progressionId: string
  customChords: ChordId[]
  bpm: number
  patternId: string
  changeClick: boolean
  volume: number
  noteBpm: number
  noteListen: ListenMode
  noteClick: boolean
  stringMode: StringMode
  stringA: number
  stringB: number
  customMelody: string
  autoTune: boolean
  diagramOrient: DiagramOrient
}

export type SavedProfile = {
  v: 1
  settings: Settings
  progress: Record<string, ProgressValue>
  checks: Record<string, boolean>
  streak: Streak
}

const KEY = (id: ProfileId) => `saitenstudio.v1.${id}`

export function defaultSettings(profile: ProfileId): Settings {
  const info = PROFILES[profile]
  return {
    theme: info.defaultTheme,
    seconds: 6,
    progressionId: info.defaultProgression,
    customChords: ['Em', 'Am'],
    bpm: 70,
    patternId: 'classic',
    changeClick: false,
    volume: 0.85,
    noteBpm: 60,
    noteListen: 'wait',
    noteClick: true,
    stringMode: '1',
    stringA: 5,
    stringB: 4,
    customMelody: '',
    autoTune: false,
    diagramOrient: 'vertical',
  }
}

export function emptySaved(profile: ProfileId): SavedProfile {
  return {
    v: 1,
    settings: defaultSettings(profile),
    progress: {},
    checks: {},
    streak: { count: 0, last: '', best: 0 },
  }
}

function clamp(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback
  return Math.min(max, Math.max(min, value))
}

function isStringIndex(value: unknown): value is number {
  return typeof value === 'number' && value >= 0 && value <= 5 && Number.isInteger(value)
}

function sanitize(profile: ProfileId, raw: unknown): SavedProfile {
  const base = emptySaved(profile)
  if (!raw || typeof raw !== 'object') return base
  const data = raw as Partial<SavedProfile>
  const incoming = (data.settings ?? {}) as Partial<Settings>
  const settings = base.settings
  if (incoming.theme === 'light' || incoming.theme === 'dark') settings.theme = incoming.theme
  settings.seconds = clamp(Number(incoming.seconds), 2, 12, settings.seconds)
  if (incoming.progressionId === 'custom' || (incoming.progressionId && incoming.progressionId in PROGRESSION_MAP)) {
    settings.progressionId = incoming.progressionId
  }
  if (Array.isArray(incoming.customChords)) {
    const chords = incoming.customChords.filter((id): id is ChordId => typeof id === 'string' && isChordId(id))
    if (chords.length > 0) settings.customChords = chords.slice(0, 8)
  }
  settings.bpm = clamp(Number(incoming.bpm), 40, 140, settings.bpm)
  if (typeof incoming.patternId === 'string' && incoming.patternId in PATTERN_MAP) settings.patternId = incoming.patternId
  settings.changeClick = Boolean(incoming.changeClick)
  settings.volume = clamp(Number(incoming.volume), 0.15, 1, settings.volume)
  settings.noteBpm = clamp(Number(incoming.noteBpm), 40, 120, settings.noteBpm)
  if (incoming.noteListen === 'wait' || incoming.noteListen === 'beat') settings.noteListen = incoming.noteListen
  settings.noteClick = incoming.noteClick !== false
  if (incoming.stringMode === '1' || incoming.stringMode === '2') settings.stringMode = incoming.stringMode
  if (isStringIndex(incoming.stringA)) settings.stringA = incoming.stringA
  if (isStringIndex(incoming.stringB) && incoming.stringB !== settings.stringA) settings.stringB = incoming.stringB
  if (settings.stringA === settings.stringB) settings.stringB = settings.stringA === 5 ? 4 : 5
  if (typeof incoming.customMelody === 'string') settings.customMelody = incoming.customMelody.slice(0, 80)
  settings.autoTune = Boolean(incoming.autoTune)
  if (incoming.diagramOrient === 'vertical' || incoming.diagramOrient === 'horizontal') {
    settings.diagramOrient = incoming.diagramOrient
  }

  const progress: Record<string, ProgressValue> = {}
  if (data.progress && typeof data.progress === 'object') {
    for (const [key, value] of Object.entries(data.progress)) {
      if (value === 0 || value === 1 || value === 2) progress[key] = value
    }
  }
  const checks: Record<string, boolean> = {}
  if (data.checks && typeof data.checks === 'object') {
    for (const [key, value] of Object.entries(data.checks)) {
      if (value === true) checks[key] = true
    }
  }
  const streak = data.streak
  const safeStreak: Streak = {
    count: streak && Number.isFinite(streak.count) ? Math.max(0, Math.floor(streak.count)) : 0,
    last: streak && typeof streak.last === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(streak.last) ? streak.last : '',
    best: streak && Number.isFinite(streak.best) ? Math.max(0, Math.floor(streak.best)) : 0,
  }
  safeStreak.best = Math.max(safeStreak.best, safeStreak.count)
  return { v: 1, settings, progress, checks, streak: safeStreak }
}

export function loadProfile(profile: ProfileId): SavedProfile {
  try {
    const raw = localStorage.getItem(KEY(profile))
    if (!raw) return emptySaved(profile)
    return sanitize(profile, JSON.parse(raw) as unknown)
  } catch {
    return emptySaved(profile)
  }
}

export function saveProfile(profile: ProfileId, data: SavedProfile): void {
  try {
    localStorage.setItem(KEY(profile), JSON.stringify(data))
  } catch {
    /* voller Speicher oder privates Fenster */
  }
}

export function markStreak(streak: Streak, today = todayISO()): Streak {
  if (streak.last === today) return streak
  const count = streak.last === addDaysISO(today, -1) ? streak.count + 1 : 1
  return { count, last: today, best: Math.max(streak.best, count) }
}
