import {
  AmbientLight,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshLambertMaterial,
  Raycaster,
  ShadowMaterial,
  Shape,
  Vector2,
} from 'three'
import { mix, ramp } from '../hills'
import { createStage, ease, type Theme } from './stage'
import { turntable } from './turntable'

export interface CareerScene {
  select: (id: string) => void
  setTheme: (theme: Theme) => void
  dispose: () => void
}

/** One sheet of card for each month, oldest at the bottom. */
export type Month = { job: string; color: string }

const SHEET = 0.078
const OPEN = 0.3

export function createCareer(
  canvas: HTMLCanvasElement,
  months: readonly Month[],
  { active, theme, still, onPick }: { active: string; theme: Theme; still: boolean; onPick: (id: string) => void },
): CareerScene {
  let night = theme === 'dark'
  let chosen = active
  let angle = -0.5
  let angleTo = angle
  const order = [...new Set(months.map((m) => m.job))]
  const hill = new Group()
  const count = months.length
  const plates: { mesh: Mesh; material: MeshLambertMaterial; job: string; color: Color; quiet: Record<Theme, Color>; rest: number; lift: number; on: number }[] = []

  const outline = (k: number) => {
    const t = k / (count - 1)
    const r = mix(2.75, 0.5, t ** 0.82)
    const shape = new Shape()
    const n = 96
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2
      const wobble = 1 + 0.13 * Math.sin(2 * a + 0.5 + t * 0.9) + 0.085 * Math.sin(3 * a + 2 - t * 1.4) + 0.035 * Math.sin(5 * a + t * 5)
      const x = Math.cos(a) * r * wobble + t * 0.42
      const y = Math.sin(a) * r * wobble * 0.94 - t * 0.2
      if (i) shape.lineTo(x, y)
      else shape.moveTo(x, y)
    }
    shape.closePath()
    return shape
  }

  months.forEach(({ job, color }, k) => {
    const geometry = new ExtrudeGeometry(outline(k), { depth: SHEET * 0.86, bevelEnabled: false })
    geometry.rotateX(-Math.PI / 2)
    const material = new MeshLambertMaterial()
    const mesh = new Mesh(geometry, material)
    mesh.castShadow = mesh.receiveShadow = true
    mesh.userData.job = job
    hill.add(mesh)
    const tone = new Color(color).offsetHSL(0, 0, k % 2 ? 0.018 : -0.012)
    // Mixed as the eye sees them, not as light adds up, or the dark layers go brown.
    const hex = `#${tone.getHexString()}`
    const quiet = { light: new Color(ramp([hex, '#ffc9bb'], 0.58)), dark: new Color(ramp([hex, '#2a1638'], 0.62)) }
    plates.push({ mesh, material, job, color: tone, quiet, rest: k * SHEET, lift: 0, on: 1 })
  })

  const flag = new Group()
  const pole = new Mesh(new CylinderGeometry(0.028, 0.028, 1.15, 8), new MeshLambertMaterial({ color: '#34122f' }))
  pole.position.y = 0.57
  const cloth = new Shape()
  cloth.moveTo(0, 0)
  cloth.lineTo(0.78, -0.21)
  cloth.lineTo(0, -0.43)
  const banner = new Mesh(new ExtrudeGeometry(cloth, { depth: 0.035, bevelEnabled: false }), new MeshLambertMaterial({ color: '#2c50e6', emissive: '#2c50e6', emissiveIntensity: 0.3 }))
  banner.position.y = 1.14
  banner.castShadow = pole.castShadow = true
  flag.add(pole, banner)
  hill.add(flag)

  const ground = new Mesh(new CircleGeometry(9, 48), new ShadowMaterial({ opacity: 0.2, color: '#5a1d45' }))
  ground.rotation.x = -Math.PI / 2
  ground.position.y = -0.01
  ground.receiveShadow = true

  const tall = count * SHEET
  const stage = createStage(canvas, {
    fov: 26,
    frame: (dt) => {
      const speed = still ? 1e6 : 7
      let moving = false
      angle = ease(angle, angleTo, still ? 1e6 : 9, dt)
      moving ||= angle !== angleTo
      hill.rotation.y = angle
      const at = order.indexOf(chosen)
      for (const p of plates) {
        const i = order.indexOf(p.job)
        const lift = i < at ? 0 : i === at ? (at ? OPEN : 0) : at ? OPEN * 2 : OPEN
        p.lift = ease(p.lift, lift, speed, dt)
        const on = p.job === chosen ? 1 : 0
        p.on = ease(p.on, on, speed, dt)
        moving ||= p.lift !== lift || p.on !== on
        p.mesh.position.y = p.rest + p.lift
        p.material.color.copy(p.quiet[night ? 'dark' : 'light']).lerp(p.color, p.on)
      }
      const top = plates[count - 1]
      flag.position.set(0.42, top.rest + SHEET + top.lift - 0.02, 0.2)
      return moving
    },
    resize: (w, h) => {
      const { camera } = stage
      const span = Math.max(tall + 3.5, 7.2 / (w / h))
      const far = span / 2 / Math.tan((26 * Math.PI) / 360)
      camera.position.set(0, tall / 2 + far * Math.sin(0.36), far * Math.cos(0.36))
      camera.lookAt(0, tall / 2 + 0.3, 0)
    },
  })
  const ambient = new AmbientLight('#fff', 2.1)
  const key = new DirectionalLight('#fff4e8', 1.7)
  key.position.set(-6, 10, 6)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 7, bottom: -5, near: 1, far: 30 })
  key.shadow.bias = -0.0006
  key.shadow.normalBias = 0.012
  key.shadow.radius = 4
  stage.scene.add(hill, ground, ambient, key)

  const dress = () => {
    ambient.intensity = night ? 1.7 : 2.3
    ;(ground.material as ShadowMaterial).opacity = night ? 0.45 : 0.16
    ;(pole.material as MeshLambertMaterial).color.set(night ? '#d9c6dd' : '#34122f')
  }
  dress()

  const ray = new Raycaster()
  const pick = (x: number, y: number) => {
    ray.setFromCamera(new Vector2(x, y), stage.camera)
    return ray.intersectObjects(plates.map((p) => p.mesh))[0]?.object.userData.job as string | undefined
  }
  const release = turntable(canvas, {
    turn: (r) => {
      angleTo += r
      stage.wake()
    },
    click: (x, y) => {
      const job = pick(x, y)
      if (job) onPick(job)
    },
    hover: (x, y) => {
      canvas.style.cursor = pick(x, y) ? 'pointer' : 'grab'
    },
  })

  return {
    select: (id) => {
      if (id === chosen) return
      // A small turn with each change, so the hill is seen from more than one side.
      angleTo += still ? 0 : (order.indexOf(id) - order.indexOf(chosen)) * 0.35
      chosen = id
      stage.wake()
    },
    setTheme: (next) => {
      night = next === 'dark'
      dress()
      stage.wake()
    },
    dispose: () => {
      release()
      stage.dispose()
    },
  }
}
