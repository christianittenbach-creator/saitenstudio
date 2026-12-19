import { useEffect, useRef, useState } from 'react'
import { formatTime, PHASES } from '../data/plan.ts'
import { PROFILES } from '../lib/profiles.ts'
import { engine } from '../audio/engine.ts'
import type { TabId } from '../state/store.tsx'
import { useStore } from '../state/store.tsx'
import { useMetro } from '../hooks/useMetro.ts'
import { IconChord, IconGoal, IconMoon, IconPractice, IconSun, IconToday, IconTune, IconMark } from './Icons.tsx'
import { ProfileGate } from './ProfileGate.tsx'
import { TodayView } from './views/TodayView.tsx'
import { TunerView } from './views/TunerView.tsx'
import { ChordsView } from './views/ChordsView.tsx'
import { PracticeView } from './views/PracticeView.tsx'
import { GoalsView } from './views/GoalsView.tsx'

const TABS: readonly { id: TabId; label: string }[] = [
  { id: 'today', label: 'Heute' },
  { id: 'tune', label: 'Stimmen' },
  { id: 'chords', label: 'Akkorde' },
  { id: 'practice', label: 'Üben' },
  { id: 'goals', label: 'Ziele' },
]

function TabIcon({ id }: { id: TabId }) {
  if (id === 'today') return <IconToday />
  if (id === 'tune') return <IconTune />
  if (id === 'chords') return <IconChord />
  if (id === 'practice') return <IconPractice />
  return <IconGoal />
}

export function AppRoot() {
  const { profile } = useStore()
  if (!profile) return <ProfileGate />
  return <Shell />
}

function Shell() {
  const store = useStore()
  const metro = useMetro()
  const [open, setOpen] = useState(false)
  const [navOpen, setNavOpen] = useState(false)
  const swiped = useRef(false)
  const profile = store.profile

  useEffect(() => {
    engine.stopMic()
    engine.stopExercise()
  }, [store.tab, store.practicePane])

  useEffect(() => {
    document.querySelector('.main')?.scrollTo(0, 0)
  }, [store.tab, store.practicePane, store.goalPane])

  useEffect(() => {
    document.documentElement.dataset.nav = navOpen ? 'open' : 'closed'
    return () => {
      document.documentElement.dataset.nav = 'closed'
    }
  }, [navOpen])

  useEffect(() => {
    if (!navOpen) return
    const id = window.setTimeout(() => setNavOpen(false), 5000)
    return () => window.clearTimeout(id)
  }, [navOpen])

  useEffect(() => {
    if (store.drill.running || metro.on) setNavOpen(false)
  }, [store.drill.running, metro.on])

  useEffect(() => {
    let tracking = false
    let fromEdge = false
    let startY = 0
    let startX = 0
    const onStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) return
      const touch = event.touches[0]
      startY = touch.clientY
      startX = touch.clientX
      const fromBottom = window.innerHeight - touch.clientY
      fromEdge = fromBottom <= 80
      const target = event.target instanceof Element ? event.target : null
      tracking = fromEdge || Boolean(target?.closest('.tabbar'))
    }
    const onMove = (event: TouchEvent) => {
      if (!tracking || event.touches.length !== 1) return
      const touch = event.touches[0]
      const dy = startY - touch.clientY
      const dx = Math.abs(touch.clientX - startX)
      if (Math.abs(dy) < 25 || Math.abs(dy) < dx) return
      swiped.current = true
      window.setTimeout(() => {
        swiped.current = false
      }, 350)
      if (dy > 0 && fromEdge) setNavOpen(true)
      if (dy < 0) setNavOpen(false)
      tracking = false
    }
    const onEnd = () => {
      tracking = false
    }
    window.addEventListener('touchstart', onStart, { passive: true })
    window.addEventListener('touchmove', onMove, { passive: true })
    window.addEventListener('touchend', onEnd)
    window.addEventListener('touchcancel', onEnd)
    return () => {
      window.removeEventListener('touchstart', onStart)
      window.removeEventListener('touchmove', onMove)
      window.removeEventListener('touchend', onEnd)
      window.removeEventListener('touchcancel', onEnd)
    }
  }, [])

  useEffect(() => {
    if (!open && !navOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      setNavOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, navOpen])

  if (!profile) return null
  const info = PROFILES[profile]

  return (
    <div className={`app${navOpen ? ' nav-open' : ''}`}>
      <header className="topbar">
        <div className="topbar-inner">
          <p className="brand">
            <IconMark />
            <span>Saitenstudio</span>
          </p>
          <div className="top-actions">
            {store.timer.running && (
              <button type="button" className="pill" onClick={() => store.setTab('today')}>
                {formatTime(store.timerLeft)} · {PHASES[store.timer.phase]?.short}
              </button>
            )}
            {metro.on && (
              <button type="button" className="pill" onClick={() => engine.stopMetronome()}>
                Takt aus
              </button>
            )}
            <button type="button" className="pill profile-pill" onClick={() => setOpen(true)}>
              {info.name}
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label={store.settings.theme === 'dark' ? 'Helles Design' : 'Dunkles Design'}
              onClick={() => store.updateSettings({ theme: store.settings.theme === 'dark' ? 'light' : 'dark' })}
            >
              {store.settings.theme === 'dark' ? <IconSun /> : <IconMoon />}
            </button>
          </div>
        </div>
      </header>
      <main className="main">
        {store.tab === 'today' && <TodayView />}
        {store.tab === 'tune' && <TunerView />}
        {store.tab === 'chords' && <ChordsView />}
        {store.tab === 'practice' && <PracticeView />}
        {store.tab === 'goals' && <GoalsView />}
      </main>
      {navOpen && <button type="button" className="nav-back" aria-label="Menü schließen" onClick={() => setNavOpen(false)} />}
      <button
        type="button"
        className="nav-peek"
        aria-expanded={navOpen}
        aria-controls="app-nav"
        aria-label={navOpen ? 'Menü einklappen' : 'Menü ausklappen'}
        onClick={() => {
          if (swiped.current) {
            swiped.current = false
            return
          }
          setNavOpen((value) => !value)
        }}
      >
        <span className="nav-peek-face">
          <i />
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M2.2 7.4 6 3.6l3.8 3.8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Menü
        </span>
      </button>
      <div className={`tabbar${navOpen ? ' open' : ''}`}>
        <nav id="app-nav" aria-label="Bereiche" inert={!navOpen}>
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-current={store.tab === item.id ? 'page' : undefined}
              onClick={() => {
                store.setTab(item.id)
                setNavOpen(false)
              }}
            >
              <TabIcon id={item.id} />
              {item.label}
            </button>
          ))}
        </nav>
      </div>
      {open && (
        <div className="sheet" role="dialog" aria-modal="true" aria-label="Profil wechseln">
          <button type="button" className="sheet-back" aria-label="Schließen" onClick={() => setOpen(false)} />
          <div className="sheet-card">
            <p className="kicker">Wer übt gerade?</p>
            <h2>Profil wechseln</h2>
            {(['chris', 'juli'] as const).map((id) => (
              <button
                key={id}
                type="button"
                className={`who who-${id}${id === profile ? ' current' : ''}`}
                onClick={() => {
                  store.chooseProfile(id)
                  setOpen(false)
                }}
              >
                <span className="kicker">{PROFILES[id].instrument}</span>
                <strong>{PROFILES[id].name}</strong>
                <span className="goal-line">{PROFILES[id].goal}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
