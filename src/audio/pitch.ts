import { centsBetween, rmsOf } from '../lib/music.ts'

export type DetectedPitch = { freq: number; clarity: number }

/**
 * YIN-Tonhöhe: Differenzfunktion, normalisierter Mittelwert, Schwelle, parabolische Feinheit.
 * Geeignet für einzelne Gitarrentöne. Akkorde bleiben damit absichtlich unsicher.
 */
export function detectPitch(samples: Float32Array, sampleRate: number): DetectedPitch | null {
  const n = samples.length
  if (n < 256 || !(sampleRate > 0)) return null
  if (rmsOf(samples) < 0.008) return null

  const tauMin = Math.max(2, Math.floor(sampleRate / 1100))
  const window = Math.floor(n / 2)
  const tauMax = Math.min(Math.floor(sampleRate / 60), n - window - 1)
  if (tauMax <= tauMin + 2) return null

  const diff = new Float32Array(tauMax + 1)
  for (let tau = 1; tau <= tauMax; tau++) {
    let sum = 0
    for (let i = 0; i < window; i++) {
      const delta = samples[i] - samples[i + tau]
      sum += delta * delta
    }
    diff[tau] = sum
  }

  const cmndf = new Float32Array(tauMax + 1)
  cmndf[0] = 1
  let running = 0
  for (let tau = 1; tau <= tauMax; tau++) {
    running += diff[tau]
    cmndf[tau] = running === 0 ? 1 : (diff[tau] * tau) / running
  }

  const threshold = 0.16
  let tau = -1
  for (let t = tauMin; t <= tauMax; t++) {
    if (cmndf[t] < threshold) {
      while (t + 1 <= tauMax && cmndf[t + 1] < cmndf[t]) t++
      tau = t
      break
    }
  }
  if (tau < 0) {
    let best = 1
    let bestTau = -1
    for (let t = tauMin; t <= tauMax; t++) {
      if (cmndf[t] < best) {
        best = cmndf[t]
        bestTau = t
      }
    }
    if (bestTau < 0 || best > 0.42) return null
    tau = bestTau
  }

  const left = Math.max(tauMin, tau - 1)
  const right = Math.min(tauMax, tau + 1)
  const s0 = cmndf[left]
  const s1 = cmndf[tau]
  const s2 = cmndf[right]
  const denom = s0 - 2 * s1 + s2
  let refined = tau
  if (left !== tau && right !== tau && denom !== 0) {
    const shift = (0.5 * (s0 - s2)) / denom
    if (shift > -1 && shift < 1) refined = tau + shift
  }
  if (!(refined > 0)) return null
  const freq = sampleRate / refined
  if (freq < 55 || freq > 1200) return null
  return { freq, clarity: Math.max(0, Math.min(1, 1 - s1)) }
}

export function downsample(input: Float32Array, factor: number): Float32Array {
  const length = Math.floor(input.length / factor)
  const out = new Float32Array(length)
  for (let i = 0; i < length; i++) {
    let sum = 0
    const base = i * factor
    for (let k = 0; k < factor; k++) sum += input[base + k]
    out[i] = sum / factor
  }
  return out
}

export function analyzePitch(samples: Float32Array, sampleRate: number): DetectedPitch | null {
  const half = downsample(samples, 2)
  return detectPitch(half, sampleRate / 2)
}

export function createSmoother(size = 3) {
  let buf: number[] = []
  return {
    push(freq: number | null): number | null {
      if (freq == null) {
        buf = []
        return null
      }
      if (buf.length > 0 && Math.abs(centsBetween(freq, buf[buf.length - 1])) > 70) {
        buf = [freq]
        return freq
      }
      buf.push(freq)
      if (buf.length > size) buf.shift()
      const sorted = [...buf].sort((a, b) => a - b)
      return sorted[sorted.length >> 1]
    },
    reset() {
      buf = []
    },
  }
}
