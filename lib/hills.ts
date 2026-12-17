/**
 * The hills: thirteen sheets of card standing one behind another, sharp peaks at the back easing
 * into rolling ground at the front. Their shapes are drawn here by hand, around what stands on
 * them: low under the words, a summit for the flag, and a valley for the sun to go down in.
 *
 * The same shapes make the flat picture sent with the page (components/hero-hills.tsx) and the 3D
 * one that replaces it (lib/scenes/hills.ts). Every sheet is as wide as the view is at its
 * distance, so a summit stands at the same place across the screen on all of them.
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

/** Summits along the far range: where across the view, how high, and how wide. */
const PEAKS = [
  [-0.06, 0.6, 0.13],
  [0.12, 0.5, 0.1],
  [0.27, 0.7, 0.11],
  [0.41, 0.46, 0.08],
  [0.525, 0.64, 0.085],
  [0.645, 1, 0.125],
  [0.765, 0.56, 0.07],
  [1.02, 0.66, 0.1],
] as const

/** Where the flag stands: on the highest summit, on the fifth sheet from the back. */
export const FLAG_AT = 0.645
export const FLAG_SHEET = 4

const far = (x: number) => {
  // The highest summit wins at each place, with the joins between them softened.
  let sum = 0
  for (const [at, high, wide] of PEAKS) sum += Math.exp(11 * high * Math.exp(-(Math.hypot(x - at, 0.012) - 0.012) / wide))
  return Math.log(sum) / 11
}
const near = (x: number) => 0.46 + 0.2 * Math.sin(x * 7.4 + 0.5) + 0.1 * Math.sin(x * 15.7 + 2.2)
/** Small breaks in the slope, so no edge looks ruled. Each sheet has its own. */
const rough = (x: number, s: number) => 0.5 * Math.sin(x * 47 + s * 1.9) + 0.32 * Math.sin(x * 83 + s * 3.1) + 0.18 * Math.sin(x * 139 + s * 0.7)

/** The top edge of every sheet: points across the view (0 to 1, with spill) and their heights. */
export function ridges(steps = 240) {
  return Array.from({ length: SHEETS }, (_, s) => {
    const t = depth(s)
    const ease = t * t * (3 - 2 * t)
    return Array.from({ length: steps + 1 }, (_, i): [number, number] => {
      const x = mix(-SPILL, 1 + SPILL, i / steps)
      const shape = mix(far(x), near(x + (1 - t) * 0.35), ease) + rough(x, s) * mix(0.035, 0.012, t)
      return [x, mix(1.7, -0.5, t) + shape * mix(3.7, 2.4, t)]
    })
  })
}

/** Height of a ridge at a place across the view. */
export function heightOn(line: readonly (readonly [number, number])[], x: number) {
  const i = clamp((x + SPILL) / (1 + 2 * SPILL)) * (line.length - 1)
  const k = Math.min(line.length - 2, Math.floor(i))
  return mix(line[k][1], line[k + 1][1], i - k)
}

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
export const DUSK = ['#c9587a', '#a13f70', '#742c62', '#461c4b', '#200d2c'] as const
export const NIGHT = ['#4b4690', '#3b3179', '#2f2160', '#221444', '#150a28'] as const

/** The sky from day (0) to night (1). The sun is on the ridge at 0.25 and gone by 0.5. */
export const SKY = [
  [0, '#ffd2bd'],
  [0.14, '#fdb08d'],
  [0.27, '#c25a74'],
  [0.5, '#5a2a63'],
  [1, '#1b1440'],
] as const
export function skyAt(n: number) {
  const i = Math.max(1, SKY.findIndex(([at]) => at >= n))
  const [[from, a], [to, b]] = [SKY[i - 1], SKY[i]]
  return ramp([a, b], (n - from) / (to - from))
}
