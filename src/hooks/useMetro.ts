import { useSyncExternalStore } from 'react'
import { engine } from '../audio/engine.ts'

export function useMetro() {
  return useSyncExternalStore(engine.subscribe, engine.getMetroSnapshot, engine.getMetroSnapshot)
}
