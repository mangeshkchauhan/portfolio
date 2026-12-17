'use client'

import { toggleTheme, useTheme } from '@/lib/use-theme'

/** The word names what pressing it does. */
export function ThemeSwitch({ className }: { className?: string }) {
  const theme = useTheme()
  return (
    <button type="button" onClick={toggleTheme} className={className} suppressHydrationWarning>
      {theme === 'dark' ? 'Let the sun up' : 'Let the sun down'}
    </button>
  )
}
