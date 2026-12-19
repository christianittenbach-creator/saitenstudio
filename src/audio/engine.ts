export type MicResult = 'ok' | 'denied' | 'missing' | 'insecure' | 'stopped' | 'error'
export type MetroSnap = { on: boolean; step: number }
export type ClickStrength = 'accent' | 'beat' | 'off'

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function denied(error: unknown): boolean {
  return error instanceof DOMException && (error.name === 'NotAllowedError' || error.name === 'SecurityError')
}

function missing(error: unknown): boolean {
  return (
    error instanceof DOMException &&
    (error.name === 'NotFoundError' || error.name === 'NotReadableError' || error.name === 'OverconstrainedError')
  )
}

export function createEngine() {
  let ctx: AudioContext | null = null
  let master: GainNode | null = null
  let volume = 0.85
  let metroTimer: number | null = null
  let beatTimer: number | null = null
  let metroToken = 0
  let exerciseToken = 0
  let metroSnap: MetroSnap = { on: false, step: -1 }
  const listeners = new Set<() => void>()

  let micStream: MediaStream | null = null
  let micSource: MediaStreamAudioSourceNode | null = null
  let analyser: AnalyserNode | null = null
  let micGen = 0
  let micPromise: Promise<MicResult> | null = null
  let timeBuf: Float32Array | null = null
  let freqBuf: Float32Array | null = null

  function emit() {
    listeners.forEach((listener) => listener())
  }

  function setMetro(on: boolean, step: number) {
    if (metroSnap.on === on && metroSnap.step === step) return
    metroSnap = { on, step }
    emit()
  }

  function context(): AudioContext | null {
    const w = window as Window & { webkitAudioContext?: typeof AudioContext }
    const Ctor = window.AudioContext ?? w.webkitAudioContext
    if (!Ctor) return null
    if (!ctx) {
      ctx = new Ctor()
      master = ctx.createGain()
      master.gain.value = volume
      const comp = ctx.createDynamicsCompressor()
      comp.threshold.value = -2
      comp.knee.value = 0
      comp.ratio.value = 12
      comp.attack.value = 0.001
      comp.release.value = 0.04
      master.connect(comp)
      comp.connect(ctx.destination)
    }
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  }

  function out(): AudioNode | null {
    context()
    return master
  }

  function later(audioTime: number): number {
    const audio = context()
    if (!audio) return 0
    return Math.max(0, (audioTime - audio.currentTime) * 1000)
  }

  function playClick(time: number, strength: ClickStrength) {
    if (strength === 'off') return
    const audio = context()
    const dest = out()
    if (!audio || !dest) return
    try {
      const start = Math.max(time, audio.currentTime)
      const accent = strength === 'accent'
      const freq = accent ? 1500 : 1120
      const peak = accent ? 0.9 : 0.8
      const dur = accent ? 0.04 : 0.034
      const env = audio.createGain()
      env.gain.setValueAtTime(0, start)
      env.gain.linearRampToValueAtTime(peak, start + 0.002)
      env.gain.exponentialRampToValueAtTime(0.0008, start + dur)
      const tone = audio.createOscillator()
      const overtone = audio.createOscillator()
      tone.type = 'sine'
      overtone.type = 'sine'
      tone.frequency.setValueAtTime(freq, start)
      overtone.frequency.setValueAtTime(freq * 2, start)
      const body = audio.createGain()
      const bright = audio.createGain()
      body.gain.value = 0.84
      bright.gain.value = 0.16
      tone.connect(body)
      overtone.connect(bright)
      body.connect(env)
      bright.connect(env)
      env.connect(dest)
      tone.start(start)
      overtone.start(start)
      const stopAt = start + dur + 0.012
      tone.stop(stopAt)
      overtone.stop(stopAt)
      tone.onended = () => {
        tone.disconnect()
        overtone.disconnect()
        body.disconnect()
        bright.disconnect()
        env.disconnect()
      }
    } catch {
      /* ignorieren */
    }
  }

  function clearMetroTimer() {
    if (metroTimer != null) {
      window.clearInterval(metroTimer)
      metroTimer = null
    }
  }

  function clearBeatTimer() {
    if (beatTimer != null) {
      window.clearInterval(beatTimer)
      beatTimer = null
    }
  }

  function stopMetronome() {
    metroToken += 1
    clearMetroTimer()
    setMetro(false, -1)
  }

  function stopExercise() {
    exerciseToken += 1
    clearBeatTimer()
  }

  function stopMic() {
    micGen += 1
    micPromise = null
    micSource?.disconnect()
    micSource = null
    analyser?.disconnect()
    analyser = null
    micStream?.getTracks().forEach((track) => track.stop())
    micStream = null
  }

  function startMetronome(options: { getBpm: () => number }) {
    stopExercise()
    stopMetronome()
    const audio = context()
    if (!audio) return
    const token = metroToken
    let step = 0
    let next = audio.currentTime + 0.08
    const schedule = () => {
      if (token !== metroToken || !ctx) return
      const bpm = clamp(options.getBpm(), 40, 140)
      const eighth = 60 / bpm / 2
      while (next < ctx.currentTime + 0.18) {
        const index = step % 8
        const time = next
        const strength: ClickStrength = index === 0 ? 'accent' : index % 2 === 0 ? 'beat' : 'off'
        playClick(time, strength)
        window.setTimeout(() => {
          if (token === metroToken) setMetro(true, index)
        }, later(time))
        next += eighth
        step += 1
      }
    }
    setMetro(true, 0)
    metroTimer = window.setInterval(schedule, 25)
    schedule()
  }

  function startBeats(getBpm: () => number, getClick: () => boolean, onBeat: (index: number) => void) {
    stopMetronome()
    stopExercise()
    const audio = context()
    if (!audio) return
    const token = exerciseToken
    let step = 0
    let next = audio.currentTime + 0.1
    const schedule = () => {
      if (token !== exerciseToken || !ctx) return
      const bpm = clamp(getBpm(), 40, 120)
      const beat = 60 / bpm
      while (next < ctx.currentTime + 0.18) {
        const index = step
        const time = next
        if (getClick()) playClick(time, index % 4 === 0 ? 'accent' : 'beat')
        window.setTimeout(() => {
          if (token === exerciseToken) onBeat(index)
        }, later(time))
        next += beat
        step += 1
      }
    }
    clearBeatTimer()
    beatTimer = window.setInterval(schedule, 25)
    schedule()
  }

  async function openMic(): Promise<MicResult> {
    if (!navigator.mediaDevices?.getUserMedia) return 'missing'
    if (!window.isSecureContext) return 'insecure'
    const gen = ++micGen
    let stream: MediaStream
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      })
    } catch (error) {
      if (denied(error)) return 'denied'
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      } catch (retry) {
        if (denied(retry)) return 'denied'
        if (missing(retry) || missing(error)) return 'missing'
        return 'error'
      }
    }
    if (gen !== micGen) {
      stream.getTracks().forEach((track) => track.stop())
      return 'stopped'
    }
    const audio = context()
    if (!audio) {
      stream.getTracks().forEach((track) => track.stop())
      return 'error'
    }
    micStream?.getTracks().forEach((track) => track.stop())
    micSource?.disconnect()
    const source = audio.createMediaStreamSource(stream)
    const node = audio.createAnalyser()
    node.fftSize = 8192
    node.smoothingTimeConstant = 0
    source.connect(node)
    micStream = stream
    micSource = source
    analyser = node
    return 'ok'
  }

  function startMic(): Promise<MicResult> {
    if (micStream && analyser) return Promise.resolve('ok')
    if (micPromise) return micPromise
    micPromise = openMic().finally(() => {
      micPromise = null
    })
    return micPromise
  }

  return {
    ensure: context,
    setVolume(value: number) {
      volume = clamp(value, 0, 1)
      if (master) master.gain.value = volume
    },
    playClick,
    currentTime() {
      return context()?.currentTime ?? 0
    },
    startMetronome,
    stopMetronome,
    startBeats,
    stopExercise,
    stopAll() {
      stopMetronome()
      stopExercise()
      stopMic()
    },
    startMic,
    stopMic,
    micActive: () => Boolean(micStream && analyser),
    readTimeDomain() {
      if (!analyser || !ctx) return null
      if (!timeBuf || timeBuf.length !== analyser.fftSize) timeBuf = new Float32Array(analyser.fftSize)
      analyser.getFloatTimeDomainData(timeBuf as Float32Array<ArrayBuffer>)
      return { samples: timeBuf, sampleRate: ctx.sampleRate }
    },
    readSpectrum() {
      if (!analyser || !ctx) return null
      if (!freqBuf || freqBuf.length !== analyser.frequencyBinCount) {
        freqBuf = new Float32Array(analyser.frequencyBinCount)
      }
      analyser.getFloatFrequencyData(freqBuf as Float32Array<ArrayBuffer>)
      return { bins: freqBuf, sampleRate: ctx.sampleRate, fftSize: analyser.fftSize }
    },
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    getMetroSnapshot: () => metroSnap,
  }
}

export const engine = createEngine()
export type Engine = ReturnType<typeof createEngine>
