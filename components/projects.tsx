'use client'

import { useEffect, useRef } from 'react'
import { projects } from '@/data/site'
import { ridges } from '@/lib/hills'
import { prefersStill } from '@/lib/motion'
import { Screen } from './screen'

const lines = ridges(80)
/** One ridge from the opening, as the top edge of a sheet. */
export function Ridge({ sheet }: { sheet: number }) {
  const line = lines[sheet].filter(([x]) => x > -0.02 && x < 1.02)
  const heights = line.map(([, y]) => y)
  const [low, high] = [Math.min(...heights), Math.max(...heights)]
  return (
    <svg className="ridge" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
      <polygon points={`-20,101 ${line.map(([x, y]) => `${(x * 1000).toFixed(0)},${(4 + (1 - (y - low) / (high - low)) * 84).toFixed(1)}`).join(' ')} 1020,101`} />
    </svg>
  )
}

/**
 * Each project is a sheet of card, cut along the top like a hill. They stop one in front of the
 * other as the page scrolls, so by the last one they make the landscape the page began with.
 */
export function Projects() {
  const list = useRef<HTMLUListElement>(null)

  useEffect(() => {
    if (prefersStill()) return
    let raf = 0
    const sheets = Array.from(list.current!.children) as HTMLElement[]
    const look = () => {
      raf = 0
      const tall = window.innerHeight
      sheets.forEach((el, i) => {
        // While a sheet stands still, the one after it is what moves.
        const next = sheets[i + 1]?.getBoundingClientRect().top ?? list.current!.getBoundingClientRect().bottom
        el.style.setProperty('--pan', Math.min(1, Math.max(0, (tall * 1.3 - next) / (tall * 0.85))).toFixed(3))
      })
    }
    const onScroll = () => {
      raf ||= requestAnimationFrame(look)
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const sheet = (e.target as Element).closest?.('li')
      sheet?.style.setProperty('--px', (e.clientX / window.innerWidth - 0.5).toFixed(3))
      sheet?.style.setProperty('--py', (e.clientY / window.innerHeight - 0.5).toFixed(3))
    }
    const el = list.current!
    look()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    el.addEventListener('pointermove', onMove)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      el.removeEventListener('pointermove', onMove)
    }
  }, [])

  return (
    <section id="projects" className="projects" aria-labelledby="projects-heading">
      <h2 id="projects-heading" className="wrap">
        {projects.heading}
      </h2>
      <ul ref={list}>
        {projects.items.map((p, i) => (
          <li key={p.name} className={`project project-${i}`} style={{ '--i': i } as React.CSSProperties}>
            <Ridge sheet={2 + i * 3} />
            <div className="project-body wrap">
              <div className="project-words">
                <h3>{p.name}</h3>
                <p className="lede">{p.what}</p>
                {p.quote && (
                  <blockquote>
                    <p>“{p.quote}”</p>
                    <cite>{p.name}</cite>
                  </blockquote>
                )}
                <p className="project-links">
                  <a className="btn" href={p.url}>
                    Visit {p.name}
                  </a>
                  {p.source && (
                    <a className="link" href={p.source} aria-label={`Source code of ${p.name}`}>
                      Source
                    </a>
                  )}
                  <span>{p.year}</span>
                </p>
              </div>
              <Screen src={p.screen} size={p.size} url={p.url} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
