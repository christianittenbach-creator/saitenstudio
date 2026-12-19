import { PROFILES } from '../lib/profiles.ts'
import { useStore } from '../state/store.tsx'
import { IconMark } from './Icons.tsx'

export function ProfileGate() {
  const { chooseProfile } = useStore()
  return (
    <div className="gate">
      <div className="gate-inner">
        <p className="wordmark">
          <IconMark /> Saitenstudio
        </p>
        <h1>Wer übt gerade?</h1>
        <p className="lead">Zwei Gitarren, ein Bildschirm. Tippe auf deinen Namen. Alles bleibt auf diesem Gerät.</p>
        <div className="who-grid">
          <button type="button" className="who who-chris" onClick={() => chooseProfile('chris')}>
            <span className="kicker">{PROFILES.chris.instrument}</span>
            <strong>{PROFILES.chris.name}</strong>
            <span>{PROFILES.chris.detail}</span>
            <span className="goal-line">{PROFILES.chris.goal}</span>
          </button>
          <button type="button" className="who who-juli" onClick={() => chooseProfile('juli')}>
            <span className="kicker">{PROFILES.juli.instrument}</span>
            <strong>{PROFILES.juli.name}</strong>
            <span>{PROFILES.juli.detail}</span>
            <span className="goal-line">{PROFILES.juli.goal}</span>
          </button>
        </div>
        <p className="sub gate-note">
          Kein Konto, nichts wird verschickt. Fortschritt, Serie und Einstellungen liegen in diesem Browser, getrennt für Chris und Juli. Auf dem anderen Handy fängt die eigene Serie bei null an.
        </p>
      </div>
    </div>
  )
}
