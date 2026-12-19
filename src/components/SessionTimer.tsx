import { formatTime, PHASES, type Phase } from '../data/plan.ts'
import { useStore } from '../state/store.tsx'

export function SessionTimer() {
  const { timer, timerLeft, startTimer, pauseTimer, resetTimer, skipPhase, setTab, setPracticePane, setGoalPane } = useStore()
  const phase = PHASES[timer.phase] ?? PHASES[0]

  function jump(target: Phase) {
    if (target.tab === 'practice') setPracticePane('changes')
    if (target.tab === 'goals') setGoalPane('songs')
    setTab(target.tab)
  }

  return (
    <article className="card timer-card">
      <p className="kicker">15 Minuten</p>
      <p className={`clock${timer.done ? ' done' : ''}`}>{timer.done ? 'Fertig' : formatTime(timerLeft)}</p>
      <h2>{timer.done ? 'Geschafft' : phase.label}</h2>
      <p className="sub">{timer.done ? 'Die Serie ist für heute gezählt.' : phase.hint}</p>
      <ol className="phases">
        {PHASES.map((item, index) => {
          const state = timer.done || index < timer.phase ? 'did' : index === timer.phase ? 'now' : ''
          return (
            <li key={item.id} className={state}>
              <span>
                {index + 1}. {item.short}
              </span>
            </li>
          )
        })}
      </ol>
      <div className="actions">
        {timer.done ? (
          <button type="button" className="primary" onClick={resetTimer}>
            Nochmal
          </button>
        ) : (
          <button type="button" className="primary" onClick={timer.running ? pauseTimer : startTimer}>
            {timer.running ? 'Pause' : timer.elapsed > 0 ? 'Weiter' : 'Start'}
          </button>
        )}
        {!timer.done && (
          <button type="button" className="ghost" onClick={skipPhase}>
            Phase überspringen
          </button>
        )}
        {(timer.running || timer.elapsed > 0) && !timer.done && (
          <button type="button" className="ghost" onClick={resetTimer}>
            Zurück
          </button>
        )}
      </div>
      {!timer.done && (
        <button type="button" className="ghost wide" onClick={() => jump(phase)}>
          {phase.tab === 'tune' ? 'Zum Stimmgerät' : phase.tab === 'practice' ? 'Zu den Wechseln' : 'Zu den Songs'}
        </button>
      )}
    </article>
  )
}
