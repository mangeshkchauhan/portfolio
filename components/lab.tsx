'use client'

import { useEffect, useRef, useState } from 'react'
import { lab } from '@/data/site'
import { prefersStill, whenNear } from '@/lib/motion'
import type { PassScene, Terrain } from '@/lib/scenes/pass'
import { Screen } from './screen'

/** The lab's two peaks and star. */
function Mark() {
  return (
    <svg viewBox="0 0 432 212" fill="currentColor" aria-hidden="true" className="mark">
      <path d="M0 208 122 52Q147 24 172 52L230 124 194 168 152 114 79 208Z" />
      <path fillOpacity="0.6" d="M156 208 268 62Q293 36 318 62L430 208H366L292 120 226 208Z" />
      <path d="M373 4Q377 28 400 32 377 36 373 60 369 36 346 32 369 28 373 4Z" />
    </svg>
  )
}

/**
 * The lab as a walk over Bali Pass. Scrolling follows the trail: a milestone goes up for each
 * product, and the pass comes last. Each step here is one stop in lib/scenes/pass.ts.
 */
export function Lab() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const steps = useRef<HTMLDivElement>(null)
  const labels = useRef<HTMLDivElement>(null)
  const scene = useRef<PassScene | null>(null)
  const [state, setState] = useState<'waiting' | 'ready' | 'failed'>('waiting')

  useEffect(() => {
    let gone = false
    let raf = 0
    const still = prefersStill()

    /** Which stop the middle of the view is at, with fractions in between. */
    const look = () => {
      raf = 0
      const stops = Array.from(steps.current!.children) as HTMLElement[]
      const middle = window.innerHeight * (window.innerWidth < 900 ? 0.74 : 0.5)
      const centres = stops.map((el) => {
        const r = el.getBoundingClientRect()
        return r.top + r.height / 2 - middle
      })
      let at = 0
      for (let i = 0; i < centres.length - 1; i++) if (centres[i] <= 0) at = i + Math.min(1, -centres[i] / (centres[i + 1] - centres[i]))
      scene.current?.walk(at)
      if (!still) stops.forEach((el, i) => el.style.setProperty('--pan', Math.min(1, Math.max(0, (at - i + 0.04) / 0.7)).toFixed(3)))
    }
    const onScroll = () => {
      raf ||= requestAnimationFrame(look)
    }

    const off = whenNear(
      canvas.current!,
      () => {
        Promise.all([import('@/lib/scenes/pass'), fetch('/terrain/bali-pass.json').then((r) => (r.ok ? (r.json() as Promise<Terrain>) : Promise.reject(r.status)))])
          .then(([{ createPass }, land]) => {
            if (gone || !canvas.current) return
            scene.current = createPass(canvas.current, land, {
              still,
              onFrame: (spots) =>
                spots.forEach(({ x, y, show }, i) => {
                  const el = labels.current?.children[i] as HTMLElement | undefined
                  el?.style.setProperty('left', `${(x * 100).toFixed(2)}%`)
                  el?.style.setProperty('top', `${(y * 100).toFixed(2)}%`)
                  el?.style.setProperty('opacity', show.toFixed(2))
                }),
            })
            setState('ready')
            look()
          })
          .catch(() => setState('failed'))
      },
      '900px',
    )
    look()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      gone = true
      off()
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      scene.current?.dispose()
      scene.current = null
    }
  }, [])

  return (
    <section id="lab" className="lab" aria-labelledby="lab-heading" data-state={state}>
      <div className="lab-stage">
        <canvas ref={canvas} role="img" aria-label={lab.pass.alt} />
        <div ref={labels} className="lab-labels" aria-hidden="true">
          {lab.products.map((p) => (
            <b key={p.name}>{p.name}</b>
          ))}
          <b>{lab.pass.name}</b>
        </div>
      </div>
      <div ref={steps} className="lab-steps wrap">
        <div className="lab-step lab-intro">
          <div>
            <Mark />
            <h2 id="lab-heading">{lab.heading}</h2>
            <p className="lede">{lab.lede}</p>
            <a href={lab.url} className="btn">
              {lab.cta}
            </a>
          </div>
        </div>
        {lab.products.map((p) => (
          <article key={p.name} className="lab-step" style={{ '--cap': p.cap } as React.CSSProperties}>
            <div>
              <h3>{p.name}</h3>
              <p className="lede">{p.what}</p>
              <Screen src={p.screen} size={p.size} url={p.url} />
              <p>{p.how}</p>
              <a href={p.url} className="btn">
                Open {p.name}
              </a>
            </div>
          </article>
        ))}
        <div className="lab-step lab-top">
          <div>
            <h3>{lab.pass.heading}</h3>
            <p className="lede">{lab.pass.caption}</p>
            <p>{lab.built}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
