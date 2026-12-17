'use client'

import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { projects } from '@/data/site'
import { prefersStill } from '@/lib/motion'
import { Shots } from './screen'

type Change = { finished: Promise<void> }

/** Runs a change so that whatever has the same name before and after it moves from one to the other. */
function morph(change: () => void, done?: () => void) {
  const doc = document as Document & { startViewTransition?: (change: () => void) => Change }
  if (!doc.startViewTransition || prefersStill()) {
    change()
    done?.()
    return
  }
  doc.startViewTransition(change).finished.finally(() => done?.())
}

/**
 * Four cards, all in view together. One leans towards the pointer and its pictures lift off it
 * while the rest step back. Opening it grows the card itself into the page about that project.
 */
export function Projects() {
  const dialog = useRef<HTMLDialogElement>(null)
  /** The card that's open, or on its way there or back. */
  const [chosen, setChosen] = useState<number | null>(null)
  const [open, setOpen] = useState(false)

  const show = (i: number) => {
    flushSync(() => setChosen(i))
    morph(() => {
      flushSync(() => setOpen(true))
      dialog.current?.showModal()
    })
  }
  const hide = () =>
    morph(
      () => {
        flushSync(() => setOpen(false))
        dialog.current?.close()
      },
      () => setChosen(null),
    )

  useEffect(() => {
    const el = dialog.current!
    // Escape closes a dialog at once, so it's caught here and closed the same way as the button.
    const onCancel = (e: Event) => {
      e.preventDefault()
      hide()
    }
    el.addEventListener('cancel', onCancel)
    return () => el.removeEventListener('cancel', onCancel)
  }, [])

  const lean = (e: React.PointerEvent<HTMLLIElement>) => {
    if (e.pointerType !== 'mouse' || prefersStill()) return
    const box = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--px', ((e.clientX - box.left) / box.width - 0.5).toFixed(3))
    e.currentTarget.style.setProperty('--py', ((e.clientY - box.top) / box.height - 0.5).toFixed(3))
  }
  const level = (e: React.PointerEvent<HTMLLIElement>) => {
    e.currentTarget.style.removeProperty('--px')
    e.currentTarget.style.removeProperty('--py')
  }

  const p = chosen === null ? null : projects.items[chosen]
  const look = (c: (typeof projects.items)[number]) => ({ '--card': c.card, '--on-card': c.ink }) as React.CSSProperties
  return (
    <section id="projects" className="projects wrap" aria-labelledby="projects-heading">
      <h2 id="projects-heading">{projects.heading}</h2>
      <ul className="cards">
        {projects.items.map((c, i) => {
          const named = chosen === i && !open
          return (
            <li key={c.name} className="card" style={look(c)} onPointerMove={lean} onPointerLeave={level}>
              <div className="card-face" style={named ? { viewTransitionName: 'project' } : undefined}>
                <div className="card-words">
                  <h3>
                    <button type="button" onClick={() => show(i)} aria-haspopup="dialog">
                      {c.name}
                    </button>
                  </h3>
                  <p>{c.line}</p>
                </div>
                <svg className="card-plus" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 4v16M4 12h16" />
                </svg>
              </div>
              <Shots name={c.screen} phone={c.phone} names={named} />
            </li>
          )
        })}
      </ul>

      <dialog
        ref={dialog}
        className="project"
        aria-labelledby="project-heading"
        style={p ? { ...look(p), ...(open ? { viewTransitionName: 'project' } : {}) } : undefined}
        onClick={(e) => {
          if (e.target === e.currentTarget) hide()
        }}
      >
        {/* First, so that it takes the focus and the page opens at its top. */}
        <button type="button" className="project-close" onClick={hide} aria-label="Close">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </button>
        {p && (
          <div className="project-body">
            <div className="project-words">
              <h2 id="project-heading">{p.name}</h2>
              <p className="lede">{p.what}</p>
              <ul>
                {p.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              {p.quote && (
                <blockquote>
                  <p>“{p.quote}”</p>
                  <cite>{p.name}</cite>
                </blockquote>
              )}
              <p className="project-stack">
                {p.year}. {p.stack}
              </p>
              <p className="project-links">
                <a className="btn" href={p.url}>
                  Visit the site
                </a>
                {p.source && (
                  <a className="link" href={p.source}>
                    Source code
                  </a>
                )}
              </p>
            </div>
            <Shots name={p.screen} phone={p.phone} names={open} />
          </div>
        )}
      </dialog>
    </section>
  )
}
