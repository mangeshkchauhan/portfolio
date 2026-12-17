import type { Day } from './training'

/**
 * The hills: thirteen sheets of card standing one behind another. The one at the back is my 7-day
 * load, the one at the front my 42-day fitness, and those between ease from one to the other.
 *
 * The same numbers draw the flat picture sent with the page (components/hero-hills.tsx) and the 3D
 * one that replaces it (lib/scenes/hills.ts). Every sheet is as wide as the view is at its
 * distance, so a day stands at the same place across the screen on all of them.
 */
export const SHEETS = 13
export const CAMERA = { fov: 30, y: 4.4, z: 17, lookY: 2.75 } as const
/** How far each sheet runs past the edges of the view, so the camera has room to move. */
export const SPILL = 0.16

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
export const mix = (a: number, b: number, t: number) => a + (b - a) * t

/** From 0 at the back to 1 at the front. */
export const depth = (sheet: number) => sheet / (SHEETS - 1)
export const sheetZ = (sheet: number) => mix(-15, 2.6, depth(sheet))

function catmull(p: number[], x: number) {
  const i = Math.floor(x)
  const u = x - i
  const at = (k: number) => p[clamp(k, 0, p.length - 1)]
  const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
  return b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)))
}

/** The top edge of every sheet: points across the view (0 to 1, with spill) and their heights. */
export function ridges(days: readonly Day[], perDay = 3) {
  const peak = Math.max(...days.map((d) => Math.max(d[1], d[2])))
  const low = Math.min(...days.map((d) => Math.min(d[1], d[2])))
  const last = days.length - 1
  return Array.from({ length: SHEETS }, (_, s) => {
    const t = depth(s)
    const ease = t * t * (3 - 2 * t)
    const values = days.map((d) => mix(d[2], d[1], ease))
    const height = (v: number) => mix(1.7, -0.5, t) + ((v - low) / (peak - low)) * mix(3.7, 2.4, t)
    const points: [number, number][] = [[-SPILL, height(values[0])]]
    for (let i = 0; i <= last * perDay; i++) points.push([i / (last * perDay), height(catmull(values, i / perDay))])
    points.push([1 + SPILL, height(values[last])])
    return points
  })
}

/** The day the flag stands on: the highest between the words on the left and the sun on the right. */
export function flagDay(days: readonly Day[]) {
  const from = Math.floor(days.length * 0.56)
  const to = Math.floor(days.length * 0.7)
  let best = from
  for (let i = from; i <= to; i++) if (days[i][2] > days[best][2]) best = i
  return best
}
export const FLAG_SHEET = 4

/** Height on the screen, 0 at the top and 1 at the bottom, through the camera at rest. */
export function screenY(y: number, z: number) {
  const dz = CAMERA.z - z
  const pitch = Math.atan2(CAMERA.lookY - CAMERA.y, CAMERA.z)
  const dy = y - CAMERA.y
  const forward = dz * Math.cos(pitch) + dy * Math.sin(pitch)
  const up = dy * Math.cos(pitch) - dz * Math.sin(pitch)
  return 0.5 - up / forward / (2 * Math.tan((CAMERA.fov * Math.PI) / 360))
}

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
/** A colour from the back of the view to the front. */
export function ramp(stops: readonly string[], t: number) {
  const x = clamp(t) * (stops.length - 1)
  const i = Math.min(stops.length - 2, Math.floor(x))
  const [a, b] = [hex(stops[i]), hex(stops[i + 1])]
  return `#${a.map((v, k) => Math.round(mix(v, b[k], x - i)).toString(16).padStart(2, '0')).join('')}`
}

export const DAWN = ['#f6ab8f', '#e9806f', '#c4506a', '#7d2b55', '#34122f'] as const
export const NIGHT = ['#4b4690', '#3b3179', '#2f2160', '#221444', '#150a28'] as const
