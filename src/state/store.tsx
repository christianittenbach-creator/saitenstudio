import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type { ChordId } from '../data/chords.ts'
import { PHASES } from '../data/plan.ts'
import { chordsOf, PROGRESSION_MAP } from '../data/practice.ts'
import { engine } from '../audio/engine.ts'
import { themeColor, type ProfileId } from '../lib/profiles.ts'
import { PROFILES } from '../lib/profiles.ts'
import {
  defaultSettings,
  loadProfile,
  markStreak,
  saveProfile,
  type ProgressValue,
  type Settings,
} from '../lib/storage.ts'
import type { Streak } from '../data/plan.ts'
import { live } from './live.ts'

export type TabId = 'today' | 'tune' | 'chords' | 'practice' | 'goals'
export type PracticePane = 'changes' | 'metro' | 'notes'
export type GoalPane = 'songs' | 'plan' | 'stand'
export type SongFilter = 'mine' | 'all'

export type Drill = { running: boolean; index: number; progress: number }
export type Timer = {
  phase: number
  running: boolean
  elapsed: number
  startedAt: number | null
  done: boolean
}

const INITIAL_DRILL: Drill = { running: false, index: 0, progress: 0 }
const INITIAL_TIMER: Timer = { phase: 0, running: false, elapsed: 0, startedAt: null, done: false }

function remaining(timer: Timer, now: number): number {
  const phase = PHASES[timer.phase]
  if (!phase) return 0
  const live = timer.running && timer.startedAt != null ? (now - timer.startedAt) / 1000 : 0
  return Math.max(0, phase.seconds - timer.elapsed - live)
}

type StoreValue = {
  profile: ProfileId | null
  settings: Settings
  progress: Record<string, ProgressValue>
  checks: Record<string, boolean>
  streak: Streak
  tab: TabId
  practicePane: PracticePane
  goalPane: GoalPane
  songFilter: SongFilter
  drill: Drill
  timer: Timer
  timerLeft: number
  pendingMelodyId: string | null
  pendingChordId: ChordId | null
  chooseProfile: (id: ProfileId) => void
  setTab: (tab: TabId) => void
  setPracticePane: (pane: PracticePane) => void
  setGoalPane: (pane: GoalPane) => void
  setSongFilter: (filter: SongFilter) => void
  updateSettings: (patch: Partial<Settings>) => void
  cycleProgress: (key: string) => void
  bumpProgress: (key: string) => void
  toggleCheck: (id: string) => void
  markPractice: () => void
  resetProgress: () => void
  startDrill: () => void
  stopDrill: () => void
  startTimer: () => void
  pauseTimer: () => void
  resetTimer: () => void
  skipPhase: () => void
  launchProgression: (id: string, opts?: { seconds?: number; patternId?: string; bpm?: number }) => void
  launchMelody: (id: string, bpm?: number) => void
  clearPendingMelody: () => void
  openChord: (id: ChordId) => void
  clearPendingChord: () => void
}

const StoreContext = createContext<StoreValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<ProfileId | null>(null)
  const [settings, setSettings] = useState<Settings>(() => defaultSettings('chris'))
  const [progress, setProgress] = useState<Record<string, ProgressValue>>({})
  const [checks, setChecks] = useState<Record<string, boolean>>({})
  const [streak, setStreak] = useState<Streak>({ count: 0, last: '', best: 0 })
  const [tab, setTab] = useState<TabId>('today')
  const [practicePane, setPracticePane] = useState<PracticePane>('changes')
  const [goalPane, setGoalPane] = useState<GoalPane>('songs')
  const [songFilter, setSongFilter] = useState<SongFilter>('mine')
  const [drill, setDrill] = useState<Drill>(INITIAL_DRILL)
  const [timer, setTimer] = useState<Timer>(INITIAL_TIMER)
  const [now, setNow] = useState(() => Date.now())
  const [pendingMelodyId, setPendingMelody] = useState<string | null>(null)
  const [pendingChordId, setPendingChord] = useState<ChordId | null>(null)

  const settingsRef = useRef(settings)
  const drillRef = useRef(drill)
  const timerRef = useRef(timer)
  const drillToken = useRef(0)

  useLayoutEffect(() => {
    settingsRef.current = settings
    drillRef.current = drill
    timerRef.current = timer
    live.bpm = settings.bpm
    live.noteBpm = settings.noteBpm
    live.noteClick = settings.noteClick
  })

  const markPractice = useCallback(() => {
    setStreak((current) => markStreak(current))
  }, [])

  const chooseProfile = useCallback((id: ProfileId) => {
    drillToken.current += 1
    engine.stopAll()
    const saved = loadProfile(id)
    engine.setVolume(saved.settings.volume)
    setProfile(id)
    setSettings(saved.settings)
    setProgress(saved.progress)
    setChecks(saved.checks)
    setStreak(saved.streak)
    setDrill(INITIAL_DRILL)
    setTimer(INITIAL_TIMER)
    setPendingMelody(null)
    setPendingChord(null)
    setSongFilter('mine')
    setTab('today')
  }, [])

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((current) => {
      const next = { ...current, ...patch }
      if (next.stringA === next.stringB) next.stringB = next.stringA === 5 ? 4 : 5
      return next
    })
  }, [])

  const cycleProgress = useCallback((key: string) => {
    setProgress((current) => {
      const value = current[key] ?? 0
      const next = ((value + 1) % 3) as ProgressValue
      return { ...current, [key]: next }
    })
  }, [])

  const bumpProgress = useCallback((key: string) => {
    setProgress((current) => {
      if ((current[key] ?? 0) >= 1) return current
      return { ...current, [key]: 1 }
    })
  }, [])

  const toggleCheck = useCallback((id: string) => {
    setChecks((current) => ({ ...current, [id]: !current[id] }))
  }, [])

  const resetProgress = useCallback(() => {
    setProgress({})
    setChecks({})
    setStreak({ count: 0, last: '', best: 0 })
  }, [])

  const stopDrill = useCallback(() => {
    drillToken.current += 1
    setDrill((current) => ({ ...current, running: false, progress: 0 }))
  }, [])

  const startDrill = useCallback(() => {
    const current = settingsRef.current
    const chords = chordsOf(current)
    if (chords.length < 2) return
    drillToken.current += 1
    if (current.changeClick) {
      engine.stopMetronome()
      engine.ensure()
      engine.playClick(engine.currentTime() + 0.02, 'beat')
    }
    setDrill({ running: true, index: 0, progress: 0 })
    markPractice()
  }, [markPractice])

  const startTimer = useCallback(() => {
    setTimer((current) => ({
      phase: current.done ? 0 : current.phase,
      elapsed: current.done ? 0 : current.elapsed,
      running: true,
      startedAt: Date.now(),
      done: false,
    }))
  }, [])

  const pauseTimer = useCallback(() => {
    setTimer((current) => {
      if (!current.running || current.startedAt == null) return current
      return {
        ...current,
        running: false,
        elapsed: current.elapsed + (Date.now() - current.startedAt) / 1000,
        startedAt: null,
      }
    })
  }, [])

  const resetTimer = useCallback(() => setTimer(INITIAL_TIMER), [])

  const skipPhase = useCallback(() => {
    setTimer((current) => {
      const last = current.phase + 1 >= PHASES.length
      if (last) {
        return {
          phase: current.phase,
          running: false,
          elapsed: PHASES[current.phase]?.seconds ?? 0,
          startedAt: null,
          done: true,
        }
      }
      return {
        phase: current.phase + 1,
        running: current.running,
        elapsed: 0,
        startedAt: current.running ? Date.now() : null,
        done: false,
      }
    })
  }, [])

  const launchProgression = useCallback(
    (id: string, opts?: { seconds?: number; patternId?: string; bpm?: number }) => {
      if (id !== 'custom' && !(id in PROGRESSION_MAP)) return
      drillToken.current += 1
      setDrill(INITIAL_DRILL)
      setSettings((current) => ({
        ...current,
        progressionId: id,
        seconds: opts?.seconds ?? current.seconds,
        patternId: opts?.patternId && opts.patternId in { beats: 1, classic: 1, eighths: 1, calm: 1 }
          ? opts.patternId
          : current.patternId,
        bpm: opts?.bpm ?? current.bpm,
      }))
      setPracticePane('changes')
      setTab('practice')
    },
    [],
  )

  const launchMelody = useCallback((id: string, bpm?: number) => {
    setPendingMelody(id)
    if (bpm) {
      setSettings((current) => ({ ...current, noteBpm: Math.min(120, Math.max(40, bpm)) }))
    }
    setPracticePane('notes')
    setTab('practice')
  }, [])

  const openChord = useCallback((id: ChordId) => {
    setPendingChord(id)
    setTab('chords')
  }, [])

  const clearPendingMelody = useCallback(() => setPendingMelody(null), [])
  const clearPendingChord = useCallback(() => setPendingChord(null), [])

  useEffect(() => {
    if (!profile) return
    saveProfile(profile, { v: 1, settings, progress, checks, streak })
  }, [profile, settings, progress, checks, streak])

  useEffect(() => {
    if (!profile) return
    engine.setVolume(settings.volume)
  }, [profile, settings.volume])

  useLayoutEffect(() => {
    const root = document.documentElement
    root.dataset.profile = profile ?? 'gate'
    root.dataset.theme = profile ? settings.theme : 'dark'
    document.title = profile ? `Saitenstudio · ${PROFILES[profile].name}` : 'Saitenstudio'
    const color = themeColor(profile, profile ? settings.theme : 'dark')
    document.getElementById('theme-color')?.setAttribute('content', color)
    document
      .querySelector('meta[name="apple-mobile-web-app-status-bar-style"]')
      ?.setAttribute('content', profile && settings.theme === 'light' ? 'default' : 'black-translucent')
  }, [profile, settings.theme])

  const progKey = `${settings.progressionId}:${settings.customChords.join(',')}`
  const seenProg = useRef(progKey)
  useEffect(() => {
    if (seenProg.current === progKey) return
    seenProg.current = progKey
    drillToken.current += 1
    setDrill(INITIAL_DRILL)
  }, [progKey])

  useEffect(() => {
    if (!drill.running) return
    const token = drillToken.current
    let raf = 0
    let last = performance.now()
    let acc = 0
    let painted = 0
    const frame = (time: number) => {
      if (token !== drillToken.current) return
      const dt = Math.min(0.05, (time - last) / 1000)
      last = time
      const current = settingsRef.current
      const chords = chordsOf(current)
      if (chords.length < 2) {
        setDrill((value) => ({ ...value, running: false, progress: 0 }))
        return
      }
      acc += dt
      if (acc >= current.seconds) {
        acc = 0
        const next = (drillRef.current.index + 1) % chords.length
        if (current.changeClick) engine.playClick(engine.currentTime() + 0.01, 'beat')
        setDrill({ running: true, index: next, progress: 0 })
      } else if (time - painted > 40) {
        painted = time
        const progressValue = Math.min(1, acc / current.seconds)
        setDrill((value) => (value.running ? { ...value, progress: progressValue } : value))
      }
      raf = window.requestAnimationFrame(frame)
    }
    raf = window.requestAnimationFrame(frame)
    return () => window.cancelAnimationFrame(raf)
  }, [drill.running])

  useEffect(() => {
    if (!timer.running || timer.startedAt == null) return
    let pending = false
    const id = window.setInterval(() => {
      const current = timerRef.current
      if (pending || !current.running || current.startedAt == null) return
      const tick = Date.now()
      const phase = PHASES[current.phase]
      if (!phase) return
      const elapsed = current.elapsed + (tick - current.startedAt) / 1000
      if (elapsed < phase.seconds) {
        setNow(tick)
        return
      }
      pending = true
      if (current.phase + 1 >= PHASES.length) {
        setTimer({ phase: current.phase, running: false, elapsed: phase.seconds, startedAt: null, done: true })
        return
      }
      setTimer({ phase: current.phase + 1, running: true, elapsed: 0, startedAt: Date.now(), done: false })
    }, 200)
    return () => window.clearInterval(id)
  }, [timer.running, timer.phase, timer.startedAt])

  const doneRef = useRef(false)
  useEffect(() => {
    if (timer.done && !doneRef.current) {
      doneRef.current = true
      markPractice()
    }
    if (!timer.done) doneRef.current = false
  }, [timer.done, markPractice])

  const value = useMemo<StoreValue>(
    () => ({
      profile,
      settings,
      progress,
      checks,
      streak,
      tab,
      practicePane,
      goalPane,
      songFilter,
      drill,
      timer,
      timerLeft: remaining(timer, now),
      pendingMelodyId,
      pendingChordId,
      chooseProfile,
      setTab,
      setPracticePane,
      setGoalPane,
      setSongFilter,
      updateSettings,
      cycleProgress,
      bumpProgress,
      toggleCheck,
      markPractice,
      resetProgress,
      startDrill,
      stopDrill,
      startTimer,
      pauseTimer,
      resetTimer,
      skipPhase,
      launchProgression,
      launchMelody,
      clearPendingMelody,
      openChord,
      clearPendingChord,
    }),
    [
      profile,
      settings,
      progress,
      checks,
      streak,
      tab,
      practicePane,
      goalPane,
      songFilter,
      drill,
      timer,
      now,
      pendingMelodyId,
      pendingChordId,
      chooseProfile,
      updateSettings,
      cycleProgress,
      bumpProgress,
      toggleCheck,
      markPractice,
      resetProgress,
      startDrill,
      stopDrill,
      startTimer,
      pauseTimer,
      resetTimer,
      skipPhase,
      launchProgression,
      launchMelody,
      openChord,
      clearPendingMelody,
      clearPendingChord,
    ],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): StoreValue {
  const value = useContext(StoreContext)
  if (!value) throw new Error('Store fehlt')
  return value
}
