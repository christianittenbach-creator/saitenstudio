import { useEffect, useState } from 'react'
import { analyzePitch, createSmoother } from '../audio/pitch.ts'
import { engine, type MicResult } from '../audio/engine.ts'
import { rmsOf } from '../lib/music.ts'

export type PitchSnapshot = {
  rms: number
  clarity: number
  freq: number | null
}

export function usePitch(active: boolean): PitchSnapshot | null {
  const [snapshot, setSnapshot] = useState<PitchSnapshot | null>(null)

  useEffect(() => {
    if (!active) return
    let stop = false
    const smoother = createSmoother(3)
    const timer = { id: 0 }
    const tick = () => {
      if (stop) return
      const read = engine.readTimeDomain()
      if (read && engine.micActive()) {
        const detected = analyzePitch(read.samples, read.sampleRate)
        const rms = rmsOf(read.samples)
        const raw = detected && detected.clarity >= 0.6 ? detected.freq : null
        setSnapshot({
          rms,
          clarity: detected?.clarity ?? 0,
          freq: smoother.push(raw),
        })
      }
      timer.id = window.setTimeout(tick, 110)
    }
    timer.id = window.setTimeout(tick, 80)
    return () => {
      stop = true
      window.clearTimeout(timer.id)
    }
  }, [active])

  return active ? snapshot : null
}

export function useMic(): { listening: boolean; error: MicResult | null; toggle: () => void; stop: () => void } {
  const [listening, setListening] = useState(false)
  const [error, setError] = useState<MicResult | null>(null)

  function stop() {
    engine.stopMic()
    setListening(false)
  }

  function toggle() {
    if (listening) {
      stop()
      setError(null)
      return
    }
    setError(null)
    setListening(true)
    void engine.startMic().then((result) => {
      if (result === 'ok') return
      setListening(false)
      if (result !== 'stopped') setError(result)
    })
  }

  return { listening, error, toggle, stop }
}

export function micMessage(result: MicResult | null, idle: string): string {
  switch (result) {
    case 'denied':
      return 'Das Mikrofon ist blockiert. Den Zugriff erlaubst du in den Browser-Einstellungen.'
    case 'missing':
      return 'Hier ist kein Mikrofon zu finden.'
    case 'insecure':
      return 'Das Mikrofon braucht eine sichere Seite (https). Über den Link auf dem Home-Bildschirm klappt es.'
    case 'error':
      return 'Das Mikrofon lässt sich gerade nicht öffnen.'
    default:
      return idle
  }
}
