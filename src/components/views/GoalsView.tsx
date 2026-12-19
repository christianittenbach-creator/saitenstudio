import { useState } from 'react'
import { progressCatalog } from '../../data/catalog.ts'
import { PLAN, recommendedWeek, stepLabel } from '../../data/plan.ts'
import { PATTERN_MAP } from '../../data/practice.ts'
import { visibleSongs, type Song } from '../../data/songs.ts'
import { useStore } from '../../state/store.tsx'
import { PatternGrid, Segment } from '../Controls.tsx'

const STATUS = ['neu', 'wackelig', 'sitzt'] as const

export function GoalsView() {
  const { goalPane, setGoalPane } = useStore()
  return (
    <section className="stack">
      <Segment
        label="Ziele"
        value={goalPane}
        onChange={setGoalPane}
        options={[
          { id: 'songs', label: 'Songs' },
          { id: 'plan', label: 'Plan' },
          { id: 'stand', label: 'Stand' },
        ]}
      />
      {goalPane === 'songs' && <SongsPanel />}
      {goalPane === 'plan' && <PlanPanel />}
      {goalPane === 'stand' && <ProgressPanel />}
    </section>
  )
}

function SongsPanel() {
  const store = useStore()
  const profile = store.profile
  if (!profile) return null
  const songs = visibleSongs(profile, store.songFilter)
  return (
    <div className="stack">
      <header>
        <p className="kicker">Songs</p>
        <h1>{profile === 'juli' ? 'Deine Playlist' : 'Deine Ziele'}</h1>
        <p className="sub">Keine Songtexte. Nur Griffe, Anschlag und der Weg in den Trainer.</p>
      </header>
      <Segment
        label="Auswahl"
        value={store.songFilter}
        onChange={store.setSongFilter}
        options={[
          { id: 'mine', label: 'Für mich' },
          { id: 'all', label: 'Alle' },
        ]}
      />
      {songs.map((song) => (
        <SongCard key={song.id} song={song} />
      ))}
    </div>
  )
}

function SongCard({ song }: { song: Song }) {
  const store = useStore()
  const pattern = song.patternId ? PATTERN_MAP[song.patternId] : undefined
  return (
    <article className={`card song${song.emphasis ? ` ${song.emphasis}` : ''}`}>
      <div className="song-top">
        <p className="kicker">{song.artist}</p>
        {song.badge && <span className={`badge on tone-${song.tone ?? 'gold'}`}>{song.badge}</span>}
      </div>
      <h2>{song.title}</h2>
      <p>{song.blurb}</p>
      {song.tips.length > 0 && (
        <ul className="tips">
          {song.tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      )}
      {pattern && (
        <>
          <PatternGrid steps={pattern.steps} active={-1} />
          <p className="sub">
            {pattern.name}
            {song.bpmHint ? ` · ${song.bpmHint}` : ''}
          </p>
        </>
      )}
      <div className="actions">
        {song.progressionId && (
          <>
            <button
              type="button"
              className="primary"
              onClick={() =>
                store.launchProgression(song.progressionId ?? '', {
                  seconds: song.seconds,
                  patternId: song.patternId,
                  bpm: song.bpm,
                })
              }
            >
              Im Wechsel-Trainer
            </button>
          </>
        )}
        {song.melodies?.map((melody) => (
          <button key={melody.id} type="button" className="primary" onClick={() => store.launchMelody(melody.id, song.bpm)}>
            {melody.label}
          </button>
        ))}
      </div>
    </article>
  )
}

function PlanPanel() {
  const { checks, toggleCheck, profile, setTab } = useStore()
  if (!profile) return null
  const focus = recommendedWeek(checks)
  const allDone = PLAN.every((week) => week.steps.every((step) => checks[step.id]))
  return (
    <div className="stack">
      <header>
        <p className="kicker">Vier Wochen</p>
        <h1>Täglich 15 Minuten</h1>
        <p className="sub">3 Minuten stimmen und lockern, 7 Minuten Griffe und Wechsel, 5 Minuten Anschlag oder Song.</p>
      </header>
      {allDone && <p className="banner">Alle vier Wochen sind angekreuzt. Ab jetzt zählt, was du wiederholen willst.</p>}
      {PLAN.map((week) => {
        const done = week.steps.filter((step) => checks[step.id]).length
        return (
          <article key={week.week} className={`card${week.week === focus ? ' feature' : ''}`}>
            <div className="song-top">
              <h2>
                Woche {week.week} · {week.title}
              </h2>
              {week.week === focus && <span className="badge on">Dran</span>}
            </div>
            <p className="sub">
              {done} von {week.steps.length}
            </p>
            {week.steps.map((step) => {
              const on = Boolean(checks[step.id])
              return (
                <button
                  key={step.id}
                  type="button"
                  className={`check${on ? ' on' : ''}`}
                  role="checkbox"
                  aria-checked={on}
                  onClick={() => toggleCheck(step.id)}
                >
                  <span className="box" aria-hidden="true" />
                  <span>{stepLabel(step, profile)}</span>
                </button>
              )
            })}
          </article>
        )
      })}
      <button type="button" className="ghost wide" onClick={() => setTab('today')}>
        15-Minuten-Timer öffnen
      </button>
    </div>
  )
}

function ProgressPanel() {
  const { progress, cycleProgress, resetProgress } = useStore()
  const [confirm, setConfirm] = useState(false)
  const groups = progressCatalog()
  const items = groups.flatMap((group) => group.items)
  const sat = items.filter((item) => progress[item.key] === 2).length
  return (
    <div className="stack">
      <header>
        <p className="kicker">Fortschritt</p>
        <h1>
          {sat} von {items.length} sitzen
        </h1>
        <p className="sub">Tippen wechselt: neu, wackelig, sitzt. Gespeichert nur in diesem Browser, für dieses Profil.</p>
      </header>
      {groups.map((group) => (
        <article key={group.id} className="card">
          <h2>{group.title}</h2>
          {group.items.map((item) => {
            const value = progress[item.key] ?? 0
            return (
              <button key={item.key} type="button" className="progress-row" onClick={() => cycleProgress(item.key)}>
                <span>{item.label}</span>
                <span className={`status status-${value}`}>{STATUS[value]}</span>
              </button>
            )
          })}
        </article>
      ))}
      {confirm ? (
        <div className="actions">
          <button
            type="button"
            className="danger"
            onClick={() => {
              resetProgress()
              setConfirm(false)
            }}
          >
            Ja, zurücksetzen
          </button>
          <button type="button" className="ghost" onClick={() => setConfirm(false)}>
            Abbrechen
          </button>
        </div>
      ) : (
        <button type="button" className="ghost wide" onClick={() => setConfirm(true)}>
          Fortschritt zurücksetzen
        </button>
      )}
    </div>
  )
}
