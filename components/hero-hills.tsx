'use client'

import { Fragment, useEffect, useRef, useState } from 'react'
import { hero } from '@/data/site'
import { FLAG_AT, FLAG_SHEET, heightOn, ridges, screenY, sheetZ } from '@/lib/hills'
import { prefersStill } from '@/lib/motion'
import type { HillsScene } from '@/lib/scenes/hills'
import { setTheme, toggleTheme, useTheme } from '@/lib/use-theme'

const lines = ridges(120)
/** Height on the screen of something this far up the flagpole. */
const onPole = (up: number) => screenY(heightOn(lines[FLAG_SHEET], FLAG_AT) + up, sheetZ(FLAG_SHEET))

/** The same hills, flat. They're in the page from the start, and stay if WebGL doesn't come. */
function FlatHills() {
  const x = FLAG_AT * 1000
  const y = (up: number) => (onPole(up) * 1000).toFixed(0)
  return (
    <svg className="hills-flat" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
      {lines.map((line, s) => (
        <Fragment key={s}>
          <polygon className={`sheet-${s}`} points={`-200,1000 ${line.map(([x, y]) => `${(x * 1000).toFixed(0)},${(screenY(y, sheetZ(s)) * 1000).toFixed(0)}`).join(' ')} 1200,1000`} />
          {s === FLAG_SHEET && (
            <>
              <line className="flat-pole" x1={x} x2={x} y1={y(1.6)} y2={y(-0.1)} />
              <polygon className="flat-flag" points={`${x},${y(1.6)} ${x + 34},${y(1.3)} ${x},${y(1)}`} />
            </>
          )}
        </Fragment>
      ))}
    </svg>
  )
}

/** The sun is on the ridge here. Past it the page turns to night, or back to day. */
const RIDGE = 0.25

export function HeroHills() {
  const theme = useTheme()
  const canvas = useRef<HTMLCanvasElement>(null)
  const flag = useRef<HTMLAnchorElement>(null)
  const sun = useRef<HTMLButtonElement>(null)
  const scene = useRef<HillsScene | null>(null)
  const pull = useRef<{ from: number; offset: number; moon: boolean; moved: boolean; night: number } | null>(null)
  const pulledNow = useRef(false)
  const [ready, setReady] = useState(false)
  const [pulled, setPulled] = useState(false)

  useEffect(() => {
    let gone = false
    const hillside = canvas.current!.closest('section')!
    const onScroll = () => scene.current?.scroll(window.scrollY / hillside.clientHeight)
    const onMove = (e: PointerEvent) => {
      if (pull.current) return
      const box = hillside.getBoundingClientRect()
      scene.current?.point((e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height)
    }
    const onLeave = () => scene.current?.point(null)
    import('@/lib/scenes/hills')
      .then(({ createHills }) => {
        if (gone || !canvas.current) return
        scene.current = createHills(canvas.current, {
          theme: document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
          still: prefersStill(),
          onFrame: (at) => {
            flag.current?.style.setProperty('left', `${at.flag[0] * 100}%`)
            flag.current?.style.setProperty('top', `${at.flag[1] * 100}%`)
            sun.current?.style.setProperty('left', `${at.sun[0] * 100}%`)
            sun.current?.style.setProperty('top', `${at.sun[1] * 100}%`)
            hillside.style.backgroundColor = at.sky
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
      hillside.style.backgroundColor = ''
      scene.current?.dispose()
      scene.current = null
    }
  }, [])

  useEffect(() => scene.current?.setTheme(theme), [theme])

  const onDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    pulledNow.current = false
    if (!scene.current || e.button !== 0) return
    const box = e.currentTarget.getBoundingClientRect()
    e.currentTarget.setPointerCapture(e.pointerId)
    pull.current = { from: e.clientY, offset: e.clientY - (box.top + box.height / 2), moon: theme === 'dark', moved: false, night: theme === 'dark' ? 1 : 0 }
  }
  const onDrag = (e: React.PointerEvent) => {
    const p = pull.current
    if (!p || !scene.current) return
    if (!p.moved) {
      if (Math.abs(e.clientY - p.from) < 5) return
      p.moved = true
      setPulled(true)
      scene.current.grab()
    }
    const box = canvas.current!.getBoundingClientRect()
    p.night = scene.current.pull((e.clientY - p.offset - box.top) / box.height)
    // The words change with the sky. It's still dark when the moon goes, so then they wait.
    if (!p.moon) setTheme(p.night > RIDGE ? 'dark' : 'light')
  }
  const onUp = () => {
    const p = pull.current
    pull.current = null
    if (!p?.moved) return
    pulledNow.current = true
    if (p.moon && p.night < 1 - RIDGE) setTheme('light')
    scene.current?.release()
  }
  const onClick = () => {
    // The browser sends a click after a pull too. That one has been dealt with.
    if (pulledNow.current) {
      pulledNow.current = false
      return
    }
    toggleTheme()
    setPulled(true)
  }

  const hint = theme === 'dark' ? hero.hint.moon : hero.hint.sun
  return (
    <>
      <div className="hills" data-ready={ready} data-pulled={pulled}>
        <FlatHills />
        <canvas ref={canvas} aria-hidden="true" />
        <button
          ref={sun}
          type="button"
          className="sun"
          onPointerDown={onDown}
          onPointerMove={onDrag}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onClick={onClick}
          aria-label={hint}
          suppressHydrationWarning
        >
          <span aria-hidden="true">{hint}</span>
        </button>
        <a ref={flag} href="#lab" className="flag" style={{ left: `${FLAG_AT * 100}%`, top: `${onPole(1.7) * 100}%` }}>
          <b>{hero.flag.name}</b>
          <span>{hero.flag.note}</span>
        </a>
      </div>
      <p className="hills-note" aria-hidden="true">
        {hint}
      </p>
    </>
  )
}
