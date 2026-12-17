import {
  AmbientLight,
  BoxGeometry,
  CatmullRomCurve3,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshLambertMaterial,
  Path,
  ShadowMaterial,
  Shape,
  TubeGeometry,
  Vector3,
} from 'three'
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

const SIDE = 6
/** Heights are drawn this much taller than true, so 3,500 m shows over 24 km. */
const TALLER = 2.1

const BANDS: [number, string][] = [
  [2450, '#1f4a3a'],
  [3000, '#2f6b4c'],
  [3450, '#5d8a53'],
  [3850, '#a9b36a'],
  [4250, '#e2c58a'],
  [4700, '#c99a86'],
  [5050, '#e8d3cf'],
  [Infinity, '#ffffff'],
]
const tint = (metres: number) => BANDS.find(([top]) => metres < top)![1]

export function createPass(canvas: HTMLCanvasElement, land: Terrain, { still }: { still: boolean }) {
  const model = new Group()
  const unit = SIDE / land.side
  const rise = unit * TALLER
  const x = (v: number) => (v / 2000 - 0.5) * SIDE
  const thick = land.step * rise

  const base = new Mesh(new BoxGeometry(SIDE, 0.22, SIDE), new MeshLambertMaterial({ color: '#173a2f' }))
  base.position.y = -0.11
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
    const sheet = new Mesh(geometry, new MeshLambertMaterial({ color: new Color(tint(e)) }))
    sheet.position.y = (e - land.low - land.step) * rise
    sheet.castShadow = sheet.receiveShadow = true
    model.add(sheet)
  }

  // The route rides on top of the sheets.
  const top = (metres: number) => Math.max(0, Math.floor((metres - land.low) / land.step)) * thick
  const points = land.route.map(([px, py, e]) => new Vector3(x(px), top(e), x(py)))
  for (let round = 0; round < 2; round++)
    points.forEach((p, i) => {
      const [a, b] = [points[Math.max(0, i - 1)], points[Math.min(points.length - 1, i + 1)]]
      p.y = Math.max(p.y, (a.y + b.y) / 2)
    })
  for (const p of points) p.y += 0.045
  const route = new Mesh(new TubeGeometry(new CatmullRomCurve3(points), points.length * 3, 0.034, 8), new MeshLambertMaterial({ color: '#ff6b3d', emissive: '#ff6b3d', emissiveIntensity: 0.35 }))
  route.castShadow = true
  model.add(route)

  const flag = new Group()
  const pole = new Mesh(new CylinderGeometry(0.024, 0.024, 0.95, 8), new MeshLambertMaterial({ color: '#ffffff' }))
  pole.position.y = 0.47
  const cloth = new Shape()
  cloth.moveTo(0, 0)
  cloth.lineTo(0.56, -0.15)
  cloth.lineTo(0, -0.31)
  const banner = new Mesh(new ExtrudeGeometry(cloth, { depth: 0.03, bevelEnabled: false }), new MeshLambertMaterial({ color: '#ff6b3d', emissive: '#ff6b3d', emissiveIntensity: 0.35 }))
  banner.position.y = 0.94
  flag.add(pole, banner)
  const [fx, fy, fe] = land.pass
  flag.position.set(x(fx), top(fe), x(fy))
  model.add(flag)

  const ground = new Mesh(new CircleGeometry(12, 48), new ShadowMaterial({ opacity: 0.28, color: '#0a1550' }))
  ground.rotation.x = -Math.PI / 2
  ground.position.y = -0.23
  ground.receiveShadow = true

  let angle = -0.62
  let angleTo = angle
  const stage = createStage(canvas, {
    fov: 24,
    frame: (dt) => {
      angle = ease(angle, angleTo, still ? 1e6 : 8, dt)
      model.rotation.y = angle
      return angle !== angleTo
    },
    resize: (w, h) => {
      // Wide enough for the corners at every angle.
      const span = Math.max(6.1, (SIDE * Math.SQRT2 * 1.06) / (w / h))
      const far = span / 2 / Math.tan((24 * Math.PI) / 360)
      stage.camera.position.set(0, 0.75 + far * Math.sin(0.6), far * Math.cos(0.6))
      stage.camera.lookAt(0, 0.75, 0)
    },
  })
  const key = new DirectionalLight('#fff3e2', 2.3)
  key.position.set(-6, 10.5, 3.5)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  Object.assign(key.shadow.camera, { left: -5.5, right: 5.5, top: 6, bottom: -6, near: 1, far: 26 })
  key.shadow.bias = -0.0006
  key.shadow.normalBias = 0.014
  key.shadow.radius = 4
  stage.scene.add(model, ground, new AmbientLight('#eef0ff', 1.75), key)

  canvas.style.cursor = 'grab'
  const release = turntable(canvas, {
    turn: (r) => {
      angleTo += r
      stage.wake()
    },
  })
  return {
    dispose: () => {
      release()
      stage.dispose()
    },
  }
}
