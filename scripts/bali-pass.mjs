/**
 * Cuts Bali Pass into layers of card: one outline for every 110 m of height, from real elevation.
 *
 *   node scripts/bali-pass.mjs <path to the Expeditions checkout>
 *
 * The route is the one Expeditions measured. Heights come from the same public elevation tiles
 * (Mapzen terrarium). Writes public/terrain/bali-pass.json, which the page loads when it is needed.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { contours } from 'd3-contour'
import sharp from 'sharp'

const repo = process.argv[2]
if (!repo) throw new Error('Say where the Expeditions checkout is.')
const load = (p) => import(pathToFileURL(resolve(repo, p)))
const { default: routes } = await load('packages/atlas/dist/routes/bali-pass.js')
const { decodePolyline3 } = await load('packages/shared/dist/route.js')

const STEP = 110
const N = 220
const ZOOM = 12

const line = routes[0].legs.filter((l) => l.method !== 'road').flatMap((l) => decodePolyline3(l.line))
const range = (k) => [Math.min(...line.map((p) => p[k])), Math.max(...line.map((p) => p[k]))]
const [west, east] = range(0)
const [south, north] = range(1)
const lon0 = (west + east) / 2
const lat0 = (south + north) / 2
const kx = 111320 * Math.cos((lat0 * Math.PI) / 180)
const ky = 110574
const side = Math.max((east - west) * kx, (north - south) * ky) * 1.16

const tiles = new Map()
const world = 256 * 2 ** ZOOM
const px = (lon) => ((lon + 180) / 360) * world
const py = (lat) => ((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * world
async function tile(x, y) {
  const key = `${x}/${y}`
  if (!tiles.has(key)) {
    const res = await fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${ZOOM}/${key}.png`)
    if (!res.ok) throw new Error(`Elevation tile ${key}: ${res.status}`)
    tiles.set(key, await sharp(Buffer.from(await res.arrayBuffer())).removeAlpha().raw().toBuffer())
  }
  return tiles.get(key)
}
async function pixel(x, y) {
  const t = await tile(Math.floor(x / 256), Math.floor(y / 256))
  const k = ((y % 256) * 256 + (x % 256)) * 3
  return t[k] * 256 + t[k + 1] + t[k + 2] / 256 - 32768
}
async function at(lon, lat) {
  const [fx, fy] = [px(lon), py(lat)]
  const [x, y] = [Math.floor(fx), Math.floor(fy)]
  const [u, v] = [fx - x, fy - y]
  return ((await pixel(x, y)) * (1 - u) + (await pixel(x + 1, y)) * u) * (1 - v) + ((await pixel(x, y + 1)) * (1 - u) + (await pixel(x + 1, y + 1)) * u) * v
}

// North is the first row, so the outlines read like a map: x east, y south.
let grid = []
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) grid.push(await at(lon0 + ((i / (N - 1) - 0.5) * side) / kx, lat0 - ((j / (N - 1) - 0.5) * side) / ky))
const g = (i, j) => grid[Math.min(N - 1, Math.max(0, j)) * N + Math.min(N - 1, Math.max(0, i))]
for (let round = 0; round < 3; round++) grid = grid.map((e, k) => (g((k % N) - 1, (k / N) | 0) + g((k % N) + 1, (k / N) | 0) + g(k % N, ((k / N) | 0) - 1) + g(k % N, ((k / N) | 0) + 1) + 2 * e) / 6)

const low = Math.floor(grid.reduce((a, b) => Math.min(a, b)) / STEP) * STEP
const high = grid.reduce((a, b) => Math.max(a, b))

const area = (ring) => Math.abs(ring.reduce((s, [x, y], i) => { const [a, b] = ring[(i + 1) % ring.length]; return s + x * b - a * y }, 0) / 2)
/** Ramer-Douglas-Peucker. */
function simplify(pts, tol) {
  if (pts.length < 3) return pts
  const [a, b] = [pts[0], pts.at(-1)]
  const len = Math.hypot(b[0] - a[0], b[1] - a[1])
  let [far, k] = [0, 0]
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i]
    const d = len < 1e-9 ? Math.hypot(p[0] - a[0], p[1] - a[1]) : Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / len
    if (d > far) [far, k] = [d, i]
  }
  return far <= tol ? [a, b] : [...simplify(pts.slice(0, k + 1), tol).slice(0, -1), ...simplify(pts.slice(k), tol)]
}

// Coordinates are whole numbers from 0 to 2000 across the square.
const q = (v) => Math.round((Math.min(N - 0.5, Math.max(0.5, v)) - 0.5) / (N - 1) * 2000)
const layers = []
for (let e = low + STEP; e < high; e += STEP) {
  const [c] = contours().size([N, N]).thresholds([e])(grid)
  const shapes = c.coordinates
    .map((poly) => poly.filter((ring) => area(ring) > 5).map((ring) => {
      const mid = ring.length >> 1
      const s = [...simplify(ring.slice(0, mid + 1), 0.22).slice(0, -1), ...simplify(ring.slice(mid), 0.22)]
      return s.slice(0, -1).flatMap(([x, y]) => [q(x), q(y)])
    }))
    .filter((poly) => poly.length && poly[0].length >= 6)
  if (shapes.length) layers.push({ e, shapes })
}

const route = []
let last = null
for (const [lon, lat] of line) {
  const x = (((lon - lon0) * kx) / side + 0.5) * 2000
  const y = (0.5 - ((lat - lat0) * ky) / side) * 2000
  if (last && Math.hypot(x - last[0], y - last[1]) < 7) continue
  last = [x, y]
  const i = (x / 2000) * (N - 1)
  const j = (y / 2000) * (N - 1)
  route.push([Math.round(x), Math.round(y), Math.round(g(Math.round(i), Math.round(j)))])
}
const pass = route.reduce((a, b) => (b[2] > a[2] ? b : a))

await mkdir('public/terrain', { recursive: true })
const out = JSON.stringify({ low, step: STEP, side: Math.round(side), layers, route, pass })
await writeFile('public/terrain/bali-pass.json', out)
console.log({ kb: Math.round(out.length / 1024), layers: layers.length, low, high: Math.round(high), sideKm: (side / 1000).toFixed(1), route: route.length, pass })
