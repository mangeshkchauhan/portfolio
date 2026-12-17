'use client'

import { useEffect, useRef, useState } from 'react'
import { work } from '@/data/site'
import { prefersStill, whenNear } from '@/lib/motion'
import type { CareerScene, Month } from '@/lib/scenes/career'
import { useTheme } from '@/lib/use-theme'

const colors: Record<string, string> = { epsilon: '#4d1c47', byjus: '#8a2f5a', fountane: '#cf5a6c', staynow: '#f39a78' }

/** A month belongs to the last job that had started by then. */
function monthsWorked(until: readonly [number, number]): Month[] {
  const oldest = [...work.jobs].reverse()
  const index = ([y, m]: readonly [number, number]) => y * 12 + m
  const out: Month[] = []
  for (let k = index(oldest[0].from); k <= index(until); k++) {
    const job = oldest.filter((j) => index(j.from) <= k).at(-1)!
    out.push({ job: job.id, color: colors[job.id] })
  }
  return out
}

/** The hill from the side, for a browser that can't draw the model. */
function FlatHill({ months, active }: { months: Month[]; active: string }) {
  const last = months.length - 1
  const top = 60
  return (
    <svg className="work-flat" viewBox="0 0 400 480" aria-hidden="true">
      {months.map(({ job, color }, k) => {
        const r = 180 - 148 * (k / last) ** 0.82
        return <ellipse key={k} cx={200 + (k / last) * 24} cy={400 - (k / last) * (400 - top - 20)} rx={r} ry={r * 0.36} fill={color} data-active={job === active} />
      })}
      <path className="flat-pole" d={`M224 ${top + 20}V${top - 50}`} />
      <path className="flat-flag" d={`M224 ${top - 50}l44 12-44 12z`} />
    </svg>
  )
}

export function Career({ until }: { until: readonly [number, number] }) {
  const theme = useTheme()
  const canvas = useRef<HTMLCanvasElement>(null)
  const list = useRef<HTMLOListElement>(null)
  const scene = useRef<CareerScene | null>(null)
  const [active, setActive] = useState<string>(work.jobs[0].id)
  const [state, setState] = useState<'waiting' | 'ready' | 'failed'>('waiting')
  const months = monthsWorked(until)

  useEffect(() => {
    let gone = false
    const off = whenNear(canvas.current!, () => {
      import('@/lib/scenes/career')
        .then(({ createCareer }) => {
          if (gone || !canvas.current) return
          scene.current = createCareer(canvas.current, monthsWorked(until), {
            active: work.jobs[0].id,
            theme: document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
            still: prefersStill(),
            onPick: (id) => document.getElementById(id)?.scrollIntoView({ behavior: prefersStill() ? 'auto' : 'smooth', block: 'center' }),
          })
          setState('ready')
        })
        .catch(() => setState('failed'))
    })
    return () => {
      gone = true
      off()
      scene.current?.dispose()
      scene.current = null
    }
  }, [until])

  // The job nearest the middle of the view is the layer that stands out.
  useEffect(() => {
    let raf = 0
    const look = () => {
      raf = 0
      const middle = window.innerHeight * (window.innerWidth < 900 ? 0.72 : 0.5)
      let best = work.jobs[0].id as string
      let near = Infinity
      for (const el of Array.from(list.current?.children ?? [])) {
        const r = el.getBoundingClientRect()
        const d = r.top <= middle && r.bottom >= middle ? 0 : Math.min(Math.abs(r.top - middle), Math.abs(r.bottom - middle))
        if (d < near) [near, best] = [d, el.id]
      }
      setActive(best)
    }
    const onScroll = () => {
      raf ||= requestAnimationFrame(look)
    }
    look()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  useEffect(() => scene.current?.select(active), [active, state])
  useEffect(() => scene.current?.setTheme(theme), [theme, state])

  return (
    <section id="work" className="work wrap" aria-labelledby="work-heading">
      <div className="work-head">
        <h2 id="work-heading">{work.heading}</h2>
        <p className="lede">Each sheet of card is a month, {months.length} so far. The flag on top is my own lab.</p>
      </div>
      <div className="work-model" data-state={state}>
        {state === 'failed' && <FlatHill months={months} active={active} />}
        <canvas ref={canvas} role="img" aria-label={`A hill made of ${months.length} sheets of card, one for each month I’ve worked, coloured by job, with a flag for Milemarker Labs on top`} />
      </div>
      <ol ref={list} className="jobs">
        {work.jobs.map((job) => (
          <li key={job.id} id={job.id} data-active={active === job.id} style={{ '--job': colors[job.id] } as React.CSSProperties}>
            <h3>{job.company}</h3>
            <p className="job-role">
              {job.role}
              <span>{job.dates}</span>
              <span>{job.where}</span>
            </p>
            <p>{job.summary}</p>
            {job.measures && (
              <dl className="measures">
                {job.measures.map((m) => (
                  <div key={m.what}>
                    <dt>{m.what}</dt>
                    <dd>
                      <s>{m.before}</s> <b>{m.after}</b>
                    </dd>
                  </div>
                ))}
              </dl>
            )}
            {job.points.length > 0 && (
              <ul>
                {job.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            )}
            <p className="stack">{job.stack}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
