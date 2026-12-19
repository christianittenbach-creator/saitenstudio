import { BADGES, effectiveStreak, nextStep, PHASES, practicedToday, suggestedChord } from '../../data/plan.ts'
import { catalogCount } from '../../data/catalog.ts'
import { CHORD_MAP } from '../../data/chords.ts'
import { PROFILES } from '../../lib/profiles.ts'
import { useStore } from '../../state/store.tsx'
import { FullGuitar } from '../FullGuitar.tsx'
import { SessionTimer } from '../SessionTimer.tsx'

export function TodayView() {
  const store = useStore()
  const profile = store.profile
  if (!profile) return null
  const info = PROFILES[profile]
  const streak = effectiveStreak(store.streak)
  const today = practicedToday(store.streak)
  const next = nextStep(store.checks, profile)
  const chord = CHORD_MAP[suggestedChord(store.checks)]
  const count = catalogCount(store.progress)
  const upcoming = BADGES.find((badge) => streak < badge.need)
  const daysLeft = upcoming ? upcoming.need - streak : 0

  return (
    <section className="stack">
      <header>
        <p className="kicker">{info.instrument}</p>
        <h1>Hallo, {info.name}</h1>
        <p className="sub">
          {info.detail}. {info.goal}
        </p>
      </header>
      <article className="card feature">
        <p className="kicker">Rechtshänder</p>
        <h2>So hältst du die Gitarre</h2>
        <FullGuitar profile={profile} />
        <button type="button" className="ghost wide" onClick={() => store.setTab('chords')}>
          Griffe auf der ganzen Gitarre
        </button>
      </article>
      <article className="card streak-card">
        <p className="kicker">Serie</p>
        <p className="streak-count">{today ? `${streak} ${streak === 1 ? 'Tag' : 'Tage'}` : streak > 0 ? `${streak}` : '0'}</p>
        <p>{today ? 'Heute schon dabei.' : 'Heute noch offen.'}</p>
        <p className="sub">
          {streak === 0
            ? 'Heute üben, dann ist der erste Funke da.'
            : upcoming
              ? `Noch ${daysLeft} ${daysLeft === 1 ? 'Tag' : 'Tage'} bis ${upcoming.label}.`
              : 'Zwei Wochen am Stück. Das sitzt.'}
          {store.streak.best > 0 ? ` Bestwert: ${store.streak.best}.` : ''}
        </p>
        <div className="badges">
          {BADGES.map((badge) => (
            <span key={badge.id} className={`badge${streak >= badge.need ? ' on' : ''}`}>
              {badge.label}
            </span>
          ))}
        </div>
      </article>
      <SessionTimer />
      <article className="card">
        <p className="kicker">Als Nächstes</p>
        {next ? (
          <p>
            Woche {next.week}: {next.text}
          </p>
        ) : (
          <p>Alle vier Wochen sind angekreuzt. Ab jetzt zählt, was du wiederholen willst.</p>
        )}
        <p className="sub">
          {count.sat} von {count.total} sitzen. Griff für heute: {chord.name}.
        </p>
        <div className="actions">
          {profile === 'juli' ? (
            <>
              <button
                type="button"
                className="primary"
                onClick={() => store.launchProgression('physical', { seconds: 4, patternId: 'classic', bpm: 72 })}
              >
                Wie ein Mädchen
              </button>
              <button type="button" className="ghost" onClick={() => store.openChord('Fleicht')}>
                F (leicht)
              </button>
            </>
          ) : (
            <>
              <button type="button" className="primary" onClick={() => store.launchMelody('tg1', 70)}>
                Top-Gun-Baustein
              </button>
              <button
                type="button"
                className="ghost"
                onClick={() => store.launchProgression('physical', { seconds: 4, patternId: 'classic', bpm: 70 })}
              >
                Physical
              </button>
            </>
          )}
          <button type="button" className="ghost" onClick={() => store.setTab('tune')}>
            Stimmen
          </button>
        </div>
      </article>
      <p className="sub">Täglich etwa 15 Minuten: {PHASES.map((phase) => phase.label).join(' · ')}.</p>
      <details className="fold">
        <summary>Auf den Home-Bildschirm legen</summary>
        <p>
          Im Browser auf Teilen tippen, dann „Zum Home-Bildschirm“. Danach öffnet sich Saitenstudio wie eine eigene App. Beim Start fragst du, wer übt. Der Fortschritt bleibt in diesem Browser.
        </p>
      </details>
    </section>
  )
}
