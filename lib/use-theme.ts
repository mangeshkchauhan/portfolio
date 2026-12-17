'use client'

import { useSyncExternalStore } from 'react'
import type { Theme } from './scenes/stage'

const listeners = new Set<() => void>()
const read = (): Theme => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

export const toggleTheme = () => setTheme(read() === 'dark' ? 'light' : 'dark')

export function setTheme(next: Theme) {
  if (next === read()) return
  document.documentElement.dataset.theme = next
  try {
    localStorage.setItem('theme', next)
  } catch {
    // Private windows may refuse. The choice then lasts until the page is closed.
  }
  listeners.forEach((l) => l())
}

export const useTheme = () => useSyncExternalStore(subscribe, read, (): Theme => 'light')
