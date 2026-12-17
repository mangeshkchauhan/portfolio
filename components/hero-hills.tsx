'use client'

import { Fragment, useEffect, useRef, useState } from 'react'
import { hero } from '@/data/site'
import { FLAG_SHEET, flagDay, ridges, screenY, sheetZ } from '@/lib/hills'
import { prefersStill } from '@/lib/motion'
import type { HillsScene } from '@/lib/scenes/hills'
import type { Training } from '@/lib/training'
import { toggleTheme, useTheme } from '@/lib/use-theme'

const date = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' })

/** The same hills, flat. They're in the page from the start, and stay if WebGL doesn't come. */
function FlatHills({ days }: { days: Training['days'] }) {
  const at = flagDay(days)
  const x = (at / (days.length - 1)) * 1000
  const foot = ridges(days, 1)[FLAG_SHEET][at + 1][1]
  const y = (up: number) => (screenY(foot + up, sheetZ(FLAG_SHEET)) * 1000).toFixed(0)
  return (
    <svg className="hills-flat" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
      {ridges(days, 1).map((line, s) => (
        <Fragment key={s}>
          <polygon className={`sheet-${s}`} points={`0,1000 ${line.map(([x, y]) => `${(Math.min(1, Math.max(0, x)) * 1000).toFixed(0)},${(screenY(y, sheetZ(s)) * 1000).toFixed(0)}`).join(' ')} 1000,1000`} />
          {s === FLAG_SHEET && (
            <>
              <line className="flat-pole" x1={x.toFixed(0)} x2={x.toFixed(0)} y1={y(1.6)} y2={y(-0.1)} />
              <polygon className="flat-flag" points={`${x.toFixed(0)},${y(1.6)} ${(x + 34).toFixed(0)},${y(1.3)} ${x.toFixed(0)},${y(1)}`} />
            </>
          )}
        </Fragment>
      ))}
    </svg>
  )
}

export function HeroHills({ training }: { training: Training }) {
  const { days, live } = training
  const theme = useTheme()
  const canvas = useRef<HTMLCanvasElement>(null)
  const flag = useRef<HTMLAnchorElement>(null)
  const sun = useRef<HTMLButtonElement>(null)
  const scene = useRef<HillsScene | null>(null)
  const [ready, setReady] = useState(false)
  const [day, setDay] = useState<number | null>(null)

  useEffect(() => {
    let gone = false
    const hillside = canvas.current!.closest('section')!
    const onScroll = () => scene.current?.scroll(window.scrollY / hillside.clientHeight)
    const onMove = (e: PointerEvent) => {
      const box = hillside.getBoundingClientRect()
      const x = (e.clientX - box.left) / box.width
      const y = (e.clientY - box.top) / box.height
      scene.current?.point(x, y)
      setDay(Math.round(Math.min(1, Math.max(0, x)) * (days.length - 1)))
    }
    const onLeave = () => {
      scene.current?.point(null)
      setDay(null)
    }
    import('@/lib/scenes/hills')
      .then(({ createHills }) => {
        if (gone || !canvas.current) return
        scene.current = createHills(canvas.current, days, {
          theme: document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
          still: prefersStill(),
          onFrame: (at) => {
            flag.current?.style.setProperty('left', `${at.flag[0] * 100}%`)
            flag.current?.style.setProperty('top', `${at.flag[1] * 100}%`)
            sun.current?.style.setProperty('left', `${at.sun[0] * 100}%`)
            sun.current?.style.setProperty('top', `${at.sun[1] * 100}%`)
          },
        })
        onScroll()
        setReady(true)
      })
      // Without WebGL the flat hills are the picture.
      .catch(() => {})
    hillside.addEventListener('pointermove', onMove)
    hillside.addEventListener('pointerleave', onLeave)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      gone = true
      hillside.removeEventListener('pointermove', onMove)
      hillside.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('scroll', onScroll)
      scene.current?.dispose()
      scene.current = null
    }
  }, [days])

  useEffect(() => scene.current?.setTheme(theme), [theme])

  const flagIndex = flagDay(days)
  const chosen = day === null ? null : days[day]
  return (
    <>
      <div className="hills" data-ready={ready}>
        <FlatHills days={days} />
        <canvas ref={canvas} aria-hidden="true" />
      <button ref={sun} type="button" className="sun" onClick={toggleTheme} aria-label={theme === 'dark' ? 'Let the sun up' : 'Let the sun down'} suppressHydrationWarning />
      <a
        ref={flag}
        href="#lab"
        className="flag"
        style={{ left: `${(flagIndex / (days.length - 1)) * 100}%`, top: `${screenY(ridges(days, 1)[FLAG_SHEET][flagIndex + 1][1] + 1.7, sheetZ(FLAG_SHEET)) * 100}%` }}
      >
        <b>{hero.flag.name}</b>
        <span>{hero.flag.note}</span>
      </a>
      </div>
      <p className="hills-note">
        {chosen ? (
          <>
            {date(chosen[0])}: fitness {Math.round(chosen[1])}, 7-day load {Math.round(chosen[2])}
          </>
        ) : (
          <>
            {live ? `These hills are my last ${days.length} days of training` : `These hills are ${days.length} days of my training, up to ${date(days[days.length - 1][0])}`}, from{' '}
            <a href="https://coach.milemarkerlabs.com/mangesh">Coach</a>.
          </>
        )}
      </p>
    </>
  )
}

