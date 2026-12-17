import {
  AmbientLight,
  BoxGeometry,
  CatmullRomCurve3,
  CircleGeometry,
  CylinderGeometry,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Path,
  ShadowMaterial,
  Shape,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from 'three'
import { clamp, mix } from '../hills'
import { createStage, ease } from './stage'
import { turntable } from './turntable'

/** Written by scripts/bali-pass.mjs. Coordinates run from 0 to 2000 across the square. */
export interface Terrain {
  low: number
  step: number
  side: number
  layers: { e: number; shapes: number[][][] }[]
  route: [number, number, number][]
  pass: [number, number, number]
}

export interface PassScene {
  /** How far along the walk: 0 at the start, then one for each stop. */
  walk: (at: number) => void
  dispose: () => void
}

/** Where a label goes, 0 to 1 across and down, and how much of it to show. */
export type Spot = { x: number; y: number; show: number }

const SIDE = 6
/** Heights are drawn this much taller than true, so 3,500 m shows over 24 km. */
const TALLER = 2.1
const FOV = 24

/** The lab's cobalt, from the valley floor to the snow. */
const BANDS: [number, string][] = [
  [2300, '#13237e'],
  [2700, '#1a31a6'],
  [3100, '#2340cb'],
  [3500, '#3f62f2'],
  [3900, '#6c88ff'],
  [4300, '#9db0ff'],
  [4700, '#c8d2ff'],
  [5050, '#e8edff'],
  [Infinity, '#ffffff'],
]
const tint = (metres: number) => BANDS.find(([top]) => metres < top)![1]
const TRAIL = '#ff7a45'

/** Where each milestone stands along the route, and its cap in the product's own colour. */
const STONES = [
  { u: 0.36, cap: '#ffc629' },
  { u: 0.63, cap: '#ff7a45' },
] as const

type View = { at: Vector3; yaw: number; tilt: number; span: number; reach: number }

export function createPass(canvas: HTMLCanvasElement, land: Terrain, { still, onFrame }: { still: boolean; onFrame: (spots: Spot[]) => void }): PassScene {
  const model = new Group()
  const unit = SIDE / land.side
  const rise = unit * TALLER
  const x = (v: number) => (v / 2000 - 0.5) * SIDE
  const thick = land.step * rise

  // ------------------------------------------------------------------ the land
  const base = new Mesh(new BoxGeometry(SIDE, 0.3, SIDE), new MeshLambertMaterial({ color: '#0e1a63' }))
  base.position.y = -0.15
  base.receiveShadow = true
  model.add(base)

  const ring = (points: number[], into: Shape | Path) => {
    for (let i = 0; i < points.length; i += 2) {
      // Shapes are drawn lying down, so north has to point up before the sheet is turned flat.
      if (i) into.lineTo(x(points[i]), -x(points[i + 1]))
      else into.moveTo(x(points[i]), -x(points[i + 1]))
    }
    into.closePath()
    return into
  }
  for (const { e, shapes } of land.layers) {
    const sheets = shapes.map(([outer, ...holes]) => {
      const shape = ring(outer, new Shape()) as Shape
      shape.holes = holes.map((h) => ring(h, new Path()))
      return shape
    })
    const geometry = new ExtrudeGeometry(sheets, { depth: thick, bevelEnabled: false })
    geometry.rotateX(-Math.PI / 2)
    const sheet = new Mesh(geometry, new MeshLambertMaterial({ color: tint(e) }))
    sheet.position.y = (e - land.low - land.step) * rise
    sheet.castShadow = sheet.receiveShadow = true
    model.add(sheet)
  }

  // ------------------------------------------------------------------ the trail, on top of the sheets
  const top = (metres: number) => Math.max(0, Math.floor((metres - land.low) / land.step)) * thick
  const points = land.route.map(([px, py, e]) => new Vector3(x(px), top(e), x(py)))
  for (let round = 0; round < 2; round++)
    points.forEach((p, i) => {
      const [a, b] = [points[Math.max(0, i - 1)], points[Math.min(points.length - 1, i + 1)]]
      p.y = Math.max(p.y, (a.y + b.y) / 2)
    })
  for (const p of points) p.y += 0.045
  const curve = new CatmullRomCurve3(points)
  const ROUND = 8
  const LENGTHS = points.length * 3
  const tube = (radius: number, colour: string, glow: number) => {
    const mesh = new Mesh(new TubeGeometry(curve, LENGTHS, radius, ROUND), new MeshLambertMaterial({ color: colour, emissive: colour, emissiveIntensity: glow }))
    model.add(mesh)
    return mesh
  }
  // The whole way shows faintly. The part already walked is lit.
  tube(0.013, '#eef1ff', 0.2)
  const walked = tube(0.027, TRAIL, 0.5)

  const walker = new Group()
  walker.add(new Mesh(new SphereGeometry(0.075, 24, 16), new MeshBasicMaterial({ color: '#ffffff' })))
  walker.add(new Mesh(new SphereGeometry(0.05, 24, 16).translate(0, 0.045, 0), new MeshBasicMaterial({ color: TRAIL })))
  model.add(walker)

  let passAt = 0
  const pass = new Vector3(x(land.pass[0]), top(land.pass[2]), x(land.pass[1]))
  for (let i = 0, near = Infinity; i <= 600; i++) {
    const d = curve.getPointAt(i / 600).distanceTo(pass)
    if (d < near) [near, passAt] = [d, i / 600]
  }

  // ------------------------------------------------------------------ milestones and the flag
  const white = new MeshLambertMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.34 })
  const stones = STONES.map(({ u, cap }) => {
    const [w, h] = [0.15, 0.24]
    const body = new Shape()
    body.moveTo(-w, 0).lineTo(w, 0).lineTo(w, h).lineTo(-w, h).closePath()
    const round = new Shape()
    round.moveTo(-w, 0).lineTo(w, 0).lineTo(w, 0.07).absarc(0, 0.07, w, 0, Math.PI, false).lineTo(-w, 0)
    const stone = new Group()
    const lower = new Mesh(new ExtrudeGeometry(body, { depth: 0.12, bevelEnabled: false }), white)
    const upper = new Mesh(new ExtrudeGeometry(round, { depth: 0.12, bevelEnabled: false, curveSegments: 24 }), new MeshLambertMaterial({ color: cap, emissive: cap, emissiveIntensity: 0.4 }))
    upper.position.y = h
    stone.add(lower, upper)
    // Two cut lines, as a real one has its distance carved in.
    for (const [k, wide] of [[0.15, 0.17], [0.08, 0.11]]) {
      const line = new Mesh(new BoxGeometry(wide, 0.025, 0.01), new MeshBasicMaterial({ color: '#13237e' }))
      line.position.set(0, k, 0.122)
      stone.add(line)
    }
    const at = curve.getPointAt(u)
    stone.position.copy(at).add(new Vector3(0, -0.05, 0))
    stone.traverse((o) => (o.castShadow = true))
    model.add(stone)
    return { stone, u, at, up: 0 }
  })

  const flag = new Group()
  const pole = new Mesh(new CylinderGeometry(0.02, 0.02, 0.8, 8), white)
  pole.position.y = 0.4
  const cloth = new Shape()
  cloth.moveTo(0, 0).lineTo(0.5, -0.14).lineTo(0, -0.29)
  const banner = new Mesh(new ExtrudeGeometry(cloth, { depth: 0.03, bevelEnabled: false }), new MeshLambertMaterial({ color: TRAIL, emissive: TRAIL, emissiveIntensity: 0.6 }))
  banner.position.y = 0.79
  flag.add(pole, banner)
  flag.position.copy(pass)
  model.add(flag)

  // ------------------------------------------------------------------ clouds, cut from the same card
  const puff = (bumps: readonly (readonly [number, number, number])[]) => {
    const shape = new Shape()
    const [first, last] = [bumps[0], bumps[bumps.length - 1]]
    shape.moveTo(first[0] - first[2], 0)
    const steps = 60
    for (let i = 0; i <= steps; i++) {
      const at = mix(first[0] - first[2], last[0] + last[2], i / steps)
      let y = 0
      for (const [cx, cy, r] of bumps) if (Math.abs(at - cx) < r) y = Math.max(y, cy + Math.sqrt(r * r - (at - cx) ** 2))
      shape.lineTo(at, y)
    }
    shape.closePath()
    return new ExtrudeGeometry(shape, { depth: 0.1, bevelEnabled: false })
  }
  const kinds = [puff([[-0.5, 0, 0.24], [-0.14, 0.08, 0.34], [0.3, 0.03, 0.27], [0.62, 0, 0.16]]), puff([[-0.36, 0, 0.2], [0, 0.06, 0.28], [0.36, 0, 0.2]])]
  const clouds = ([[0, -3.1, 2.35, -2.5, 1, 0.05], [1, 0.4, 2.75, -3.1, 1.1, 0.034], [0, 3.2, 2.15, -1.7, 0.8, 0.045], [1, -1.6, 2.5, -1.4, 0.7, 0.06], [1, 2.4, 2.3, 2.1, 0.62, 0.052]] as const).map(([kind, cx, cy, cz, size, speed]) => {
    const cloud = new Mesh(kinds[kind], white)
    cloud.position.set(cx, cy, cz)
    cloud.scale.setScalar(size)
    return { cloud, speed, size }
  })

  // ------------------------------------------------------------------ the walk
  const look = (p: Vector3, dx: number, dy: number, dz: number) => p.clone().add(new Vector3(dx, dy, dz))
  const views: View[] = [
    { at: new Vector3(0, 0.55, 0), yaw: 0.62, tilt: 0.56, span: 6.3, reach: 0.12 },
    { at: look(stones[0].at, 0, 0.3, 0.2), yaw: -0.2, tilt: 0.86, span: 3.1, reach: STONES[0].u },
    { at: look(stones[1].at, -0.15, 0.35, 0.2), yaw: 1.2, tilt: 0.46, span: 2.9, reach: STONES[1].u },
    { at: look(pass, 0, 0.1, -0.2), yaw: 0.8, tilt: 0.36, span: 3.9, reach: 1 },
  ]
  const last = views.length - 1
  let at = 0
  let atTo = 0
  let turn = 0
  let turnTo = 0
  let wide = true
  let time = 0
  const v = new Vector3()
  const aim = new Vector3()

  const ground = new Mesh(new CircleGeometry(14, 48), new ShadowMaterial({ opacity: 0.3, color: '#0a1550' }))
  ground.rotation.x = -Math.PI / 2
  ground.position.y = -0.31
  ground.receiveShadow = true

  const stage = createStage(canvas, {
    fov: FOV,
    frame: (dt) => {
      at = ease(at, atTo, still ? 1e6 : 5, dt)
      turn = ease(turn, turnTo, still ? 1e6 : 8, dt)
      const k = Math.min(last - 1, Math.floor(at))
      // The camera rests at each stop and does its travelling in between.
      const u = at - k
      const t = u * u * (3 - 2 * u)
      const [a, b] = [views[k], views[k + 1]]
      const { camera } = stage
      const span = Math.max(mix(a.span, b.span, t), (mix(a.span, b.span, t) * (wide ? 1.05 : 1.28)) / camera.aspect)
      const far = span / 2 / Math.tan((FOV * Math.PI) / 360)
      const yaw = mix(a.yaw, b.yaw, t) + turn
      const tilt = mix(a.tilt, b.tilt, t)
      aim.lerpVectors(a.at, b.at, t)
      camera.position.set(aim.x + Math.sin(yaw) * Math.cos(tilt) * far, aim.y + Math.sin(tilt) * far, aim.z + Math.cos(yaw) * Math.cos(tilt) * far)
      camera.lookAt(aim)
      camera.updateMatrixWorld()

      const reach = mix(a.reach, b.reach, t)
      walked.geometry.setDrawRange(0, Math.round(reach * LENGTHS) * ROUND * 6)
      walker.position.copy(curve.getPointAt(reach))
      walker.position.y += 0.05
      for (const s of stones) {
        const up = clamp((reach - s.u + 0.07) / 0.06)
        if (up !== s.up) stage.renderer.shadowMap.needsUpdate = true
        s.up = up
        // A little past full height, then back.
        s.stone.scale.setScalar(Math.max(0.001, up * (1 + 0.5 * Math.sin(up * Math.PI))))
        s.stone.rotation.y = yaw
      }
      flag.rotation.y = yaw - 0.35
      time += still ? 0 : dt
      for (const { cloud, speed, size } of clouds) {
        cloud.position.x += still ? 0 : speed * dt
        if (cloud.position.x > 4.6) cloud.position.x = -4.6
        // They shrink away at the edges of the land, and whenever the camera is close.
        const edge = clamp((4.6 - Math.abs(cloud.position.x)) / 1.2)
        cloud.scale.setScalar(Math.max(0.001, size * edge * (cloud.position.z > 0 ? clamp((span - 4.5) / 1.5) : 1)))
        cloud.rotation.y = yaw
      }

      const spot = (p: Vector3, up: number, show: number): Spot => {
        v.copy(p)
        v.y += up
        v.project(camera)
        return { x: (v.x + 1) / 2, y: (1 - v.y) / 2, show }
      }
      onFrame([...stones.map((s) => spot(s.at, 0.52, s.up * clamp(1.6 - Math.abs(at - 1 - stones.indexOf(s)) * 1.6))), spot(pass, 0.86, clamp((at - 2.3) / 0.4))])
      return !still || at !== atTo || turn !== turnTo
    },
    resize: (w, h) => {
      // With room for them, the words stand on the left and the land moves over.
      wide = w >= 900
      if (wide) stage.camera.setViewOffset(w, h, -w * 0.23, 0, w, h)
      else stage.camera.clearViewOffset()
      stage.renderer.shadowMap.needsUpdate = true
    },
  })
  const key = new DirectionalLight('#fff3e2', 2.2)
  key.position.set(-6, 9, 4)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  Object.assign(key.shadow.camera, { left: -5.5, right: 5.5, top: 6, bottom: -6, near: 1, far: 26 })
  key.shadow.bias = -0.0006
  key.shadow.normalBias = 0.014
  key.shadow.radius = 4
  stage.scene.add(model, ground, new AmbientLight('#eef0ff', 1.7), key, ...clouds.map((c) => c.cloud))
  // The land never moves, only the camera, so its shadows are drawn once.
  stage.renderer.shadowMap.autoUpdate = false
  stage.renderer.shadowMap.needsUpdate = true

  canvas.style.cursor = 'grab'
  const release = turntable(canvas, {
    turn: (r) => {
      turnTo = clamp(turnTo - r, -1.4, 1.4)
      stage.wake()
    },
  })
  return {
    walk: (next) => {
      if (next === atTo) return
      atTo = clamp(next, 0, last)
      turnTo = 0
      stage.wake()
    },
    dispose: () => {
      release()
      stage.dispose()
    },
  }
}
