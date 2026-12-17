'use client'

import { useEffect, useRef, useState } from 'react'
import { lab } from '@/data/site'
import { prefersStill, whenNear } from '@/lib/motion'
import type { Terrain } from '@/lib/scenes/pass'

export function PassModel() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [state, setState] = useState<'waiting' | 'ready' | 'failed'>('waiting')

  useEffect(() => {
    let gone = false
    let scene: { dispose: () => void } | null = null
    const off = whenNear(canvas.current!, () => {
      Promise.all([import('@/lib/scenes/pass'), fetch('/terrain/bali-pass.json').then((r) => (r.ok ? (r.json() as Promise<Terrain>) : Promise.reject(r.status)))])
        .then(([{ createPass }, land]) => {
          if (gone || !canvas.current) return
          scene = createPass(canvas.current, land, { still: prefersStill() })
          setState('ready')
        })
        .catch(() => setState('failed'))
    })
    return () => {
      gone = true
      off()
      scene?.dispose()
    }
  }, [])

  return (
    <figure className="pass" data-state={state}>
      <canvas ref={canvas} role="img" aria-label={lab.pass.alt} />
      <figcaption>{lab.pass.caption}</figcaption>
    </figure>
  )
}
