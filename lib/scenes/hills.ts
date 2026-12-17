import {
  AmbientLight,
  CircleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PointLight,
  Shape,
  Vector3,
} from 'three'
import { CAMERA, clamp, DAWN, depth, DUSK, FLAG_AT, FLAG_SHEET, heightOn, mix, NIGHT, ramp, ridges, SHEETS, sheetZ, skyAt } from '../hills'
import { createStage, ease, type Theme } from './stage'

export interface HillsScene {
  setTheme: (theme: Theme) => void
  /** Where the pointer is across the picture, 0 to 1, or null once it has left. */
  point: (x: number | null, y?: number) => void
  /** Takes hold of whichever is up, the sun or the moon. */
  grab: () => void
  /** Puts it at this height in the picture, 0 to 1. Answers how far into the night that is. */
  pull: (y: number) => number
  /** Lets go. It then goes the rest of the way for the theme. */
  release: () => void
  /** How far the hero has been scrolled away, 0 to 1. */
  scroll: (p: number) => void
  dispose: () => void
}

const THICK = 0.5

export function createHills(
  canvas: HTMLCanvasElement,
  { theme, still, onFrame }: { theme: Theme; still: boolean; onFrame: (at: { flag: [number, number]; sun: [number, number]; sky: string }) => void },
): HillsScene {
  const lines = ridges()
  let night = theme === 'dark' ? 1 : 0
  let nightTo = night
  let aim: { x: number; y: number } = { x: 0, y: 0 }
  const look = { x: 0, y: 0 }
  let scrolled = 0
  let held: 'sun' | 'moon' | null = null
  const v = new Vector3()
  let painted = -1

  const sheets: { mesh: Mesh; material: MeshLambertMaterial; half: number }[] = []
  const group = new Group()

  const halfWidth = (z: number) => Math.tan((CAMERA.fov * Math.PI) / 360) * Math.hypot(CAMERA.z - z, CAMERA.y - CAMERA.lookY) * stage.camera.aspect
  const heightAt = (sheet: number, at: number) => heightOn(lines[sheet], at)
  const xAt = (sheet: number, at: number) => (at - 0.5) * 2 * sheets[sheet].half

  const stage = createStage(canvas, {
    fov: CAMERA.fov,
    frame: (dt) => {
      const speed = still ? 1e6 : 3.2
      if (!held) night = ease(night, nightTo, still ? 1e6 : 2.2, dt)
      look.x = ease(look.x, aim.x, speed, dt)
      look.y = ease(look.y, aim.y, speed, dt)
      paint()
      const { camera } = stage
      camera.position.set(look.x * 1.5, CAMERA.y + look.y * 0.55 + scrolled * 3.2, CAMERA.z - scrolled * 2.5)
      camera.lookAt(look.x * 0.35, CAMERA.lookY - scrolled * 0.6, 0)
      camera.updateMatrixWorld()
      sun.quaternion.copy(camera.quaternion)
      moon.quaternion.copy(camera.quaternion)
      const to = (p: Vector3): [number, number] => (p.project(camera), [(p.x + 1) / 2, (1 - p.y) / 2])
      onFrame({ flag: to(v.copy(flag.position).setY(flag.position.y + 1.75)), sun: to(new Vector3().copy((held ? held === 'moon' : night > 0.5) ? moon.position : sun.position)), sky: skyAt(night) })
      return (!held && night !== nightTo) || look.x !== aim.x || look.y !== aim.y
    },
    resize: () => layout(),
  })
  const { scene } = stage
  scene.add(group)

  // ------------------------------------------------------------------ the sheets of card
  for (let s = 0; s < SHEETS; s++) {
    const line = lines[s]
    const shape = new Shape()
    shape.moveTo((line[0][0] - 0.5) * 2, -7)
    for (const [x, y] of line) shape.lineTo((x - 0.5) * 2, y)
    shape.lineTo((line[line.length - 1][0] - 0.5) * 2, -7)
    shape.closePath()
    const geometry = new ExtrudeGeometry(shape, { depth: THICK, bevelEnabled: false, curveSegments: 1 })
    const material = new MeshLambertMaterial({ color: '#fff' })
    const mesh = new Mesh(geometry, material)
    mesh.position.z = sheetZ(s) - THICK
    mesh.castShadow = mesh.receiveShadow = true
    group.add(mesh)
    sheets.push({ mesh, material, half: 1 })
  }

  // ------------------------------------------------------------------ pines on the nearest sheets
  const pineMaterial = new MeshLambertMaterial({ color: '#fff' })
  const pineSpots: { sheet: number; at: number; s: number }[] = []
  let seed = 7
  const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
  for (const [sheet, count, size] of [[8, 13, 0.42], [10, 15, 0.46], [12, 11, 0.5]] as const) {
    for (let i = 0; i < count; i++) {
      const at = (i + 0.2 + random() * 0.6) / count
      // Stand in loose groups, and leave gaps between them.
      if (Math.sin(at * 17 + sheet) < -0.15) continue
      pineSpots.push({ sheet, at, s: size * mix(0.7, 1.35, random()) })
    }
  }
  const tier = new ConeGeometry(0.5, 1, 7)
  const pines = new InstancedMesh(tier, pineMaterial, pineSpots.length * 3)
  pines.castShadow = true
  group.add(pines)

  // ------------------------------------------------------------------ the flag, the tent, the sky
  const flagAt = FLAG_AT
  const flag = new Group()
  const poleMaterial = new MeshLambertMaterial({ color: '#34122f' })
  const pole = new Mesh(new CylinderGeometry(0.035, 0.035, 1.75, 8), poleMaterial)
  pole.position.y = 0.87
  const cloth = new Shape()
  cloth.moveTo(0, 0)
  cloth.lineTo(1.15, -0.3)
  cloth.lineTo(0, -0.62)
  const banner = new Mesh(new ExtrudeGeometry(cloth, { depth: 0.05, bevelEnabled: false }), new MeshLambertMaterial({ color: '#2c50e6', emissive: '#2c50e6', emissiveIntensity: 0.35 }))
  banner.position.y = 1.72
  for (const m of [pole, banner]) m.castShadow = true
  flag.add(pole, banner)
  group.add(flag)

  const tentAt = 0.63
  const tent = new Group()
  const canvasShape = new Shape()
  canvasShape.moveTo(-0.42, 0)
  canvasShape.lineTo(0, 0.52)
  canvasShape.lineTo(0.42, 0)
  const tentMaterial = new MeshLambertMaterial({ color: '#ffb069', side: DoubleSide })
  const fly = new Mesh(new ExtrudeGeometry(canvasShape, { depth: 0.42, bevelEnabled: false }), tentMaterial)
  const doorShape = new Shape()
  doorShape.moveTo(-0.16, 0)
  doorShape.lineTo(0, 0.36)
  doorShape.lineTo(0.16, 0)
  const doorMaterial = new MeshBasicMaterial({ color: '#34122f' })
  const door = new Mesh(new ExtrudeGeometry(doorShape, { depth: 0.01, bevelEnabled: false }), doorMaterial)
  door.position.z = 0.425
  fly.castShadow = true
  const glow = new PointLight('#ffb45e', 0, 4, 1.6)
  glow.position.set(0, 0.25, 1.3)
  tent.add(fly, door, glow)
  tent.scale.setScalar(0.92)
  group.add(tent)

  // Flat discs turned to the camera: a ball this near the edge of the view is drawn as an egg.
  const sunMaterial = new MeshBasicMaterial({ color: '#ff8f5e' })
  const sun = new Mesh(new CircleGeometry(1.75, 64), sunMaterial)
  const moonMaterial = new MeshLambertMaterial({ color: '#f6ead9', emissive: '#f6ead9', emissiveIntensity: 0.35 })
  const moon = new Mesh(new CircleGeometry(1.15, 64), moonMaterial)
  scene.add(sun, moon)

  // ------------------------------------------------------------------ light
  const ambient = new AmbientLight('#ffffff', 2.1)
  const key = new DirectionalLight('#fff2e4', 1.5)
  key.position.set(13, 17, 17)
  key.target.position.set(0, 0, -5)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.bias = -0.0008
  key.shadow.normalBias = 0.03
  key.shadow.radius = 5
  scene.add(ambient, key, key.target)

  function layout() {
    sheets.forEach((sheet, s) => {
      sheet.half = halfWidth(sheetZ(s))
      sheet.mesh.scale.x = sheet.half
    })
    const reach = Math.min(34, sheets[0].half * 1.35)
    Object.assign(key.shadow.camera, { left: -reach, right: reach, top: 15, bottom: -15, near: 1, far: 80 })
    key.shadow.camera.updateProjectionMatrix()

    const m = new Matrix4()
    const small = clamp(stage.camera.aspect / 1.2, 0.62, 1)
    pineSpots.forEach(({ sheet, at, s }, i) => {
      const x = xAt(sheet, at)
      const y = heightAt(sheet, at) + 0.02
      const z = sheetZ(sheet) - THICK / 2
      // On a phone the same ninety days stand closer together, so every other pine goes.
      const k = stage.camera.aspect < 0.9 && i % 2 ? 0 : s * small
      for (let t = 0; t < 3; t++) {
        const w = k * (0.78 - t * 0.19)
        m.makeScale(w, k * 0.95, w).setPosition(x, y + k * (0.5 + t * 0.5), z)
        pines.setMatrixAt(i * 3 + t, m)
      }
    })
    pines.instanceMatrix.needsUpdate = true
    flag.position.set(xAt(FLAG_SHEET, flagAt), heightAt(FLAG_SHEET, flagAt) - 0.05, sheetZ(FLAG_SHEET) - THICK / 2)
    flag.scale.setScalar(mix(0.8, 1, small))
    tent.scale.setScalar(0.92 * mix(0.55, 1, small))
    tent.position.set(xAt(11, tentAt), heightAt(11, tentAt) - 0.04, sheetZ(11) - THICK + 0.04)
    painted = -1
  }

  /** How high the sun and the moon stand, and where both are out of sight behind the hills. */
  const DOWN = -2.2
  const high = () => {
    // On a phone there is no room beside the flag, so they stay low, behind the last ridge.
    const wide = clamp((stage.camera.aspect - 0.75) / 0.6)
    return { x: halfWidth(-20) * mix(0.74, 0.82, wide), sun: mix(3.9, 7.7, wide), moon: mix(4.6, 7.4, wide) }
  }

  const [a, b, c] = [new Color(), new Color(), new Color()]
  function paint() {
    if (painted === night) return
    painted = night
    sheets.forEach(({ material }, s) => {
      const t = depth(s)
      c.set(ramp(DUSK, t))
      if (night < 0.5) material.color.set(ramp(DAWN, t)).lerp(c, clamp(night / 0.36))
      else material.color.copy(c).lerp(b.set(ramp(NIGHT, t)), night * 2 - 1)
    })
    pineMaterial.color.set('#4a1a3d').lerp(b.set('#1c0f33'), night)
    ambient.intensity = mix(2.45, 1.9, night)
    ambient.color.set('#ffffff').lerp(b.set('#cfd0ff'), night)
    key.intensity = mix(1.15, 1.1, night)
    // The light goes down with the sun, so the shadows reach across the hills, then comes up as the moon's.
    const dusk = 1 - Math.abs(night * 2 - 1)
    key.position.set(mix(13, 19, dusk), mix(17, 6.5, dusk), mix(17, 11, dusk))
    if (night < 0.5) key.color.set('#fff2e4').lerp(a.set('#ff9a6b'), night * 2)
    else key.color.set('#ff9a6b').lerp(a.set('#aebcff'), night * 2 - 1)
    tentMaterial.color.set('#ffb069').lerp(b.set('#b4551f'), night)
    tentMaterial.emissive.set('#ff8a35')
    const lamp = clamp((night - 0.2) / 0.5)
    tentMaterial.emissiveIntensity = lamp * 0.3
    doorMaterial.color.set('#34122f').lerp(b.set('#ffe3b0'), lamp)
    glow.intensity = lamp * 9
    poleMaterial.color.set('#34122f').lerp(b.set('#d9c6dd'), night)
    // First the sun goes down, then the moon comes up in its place.
    const top = high()
    const small = clamp(stage.camera.aspect / 1.3, 0.55, 1)
    sun.position.set(top.x, mix(top.sun, DOWN, clamp(night * 2)), -20)
    moon.position.set(top.x, mix(top.moon, DOWN, clamp(2 - night * 2)), -20)
    sunMaterial.color.set('#ff8f5e').lerp(b.set('#ff5a36'), clamp(night * 3))
    sun.scale.setScalar(small)
    moon.scale.setScalar(small)
  }

  return {
    setTheme: (next) => {
      nightTo = next === 'dark' ? 1 : 0
      stage.wake()
    },
    point: (x, y = 0.5) => {
      aim = x === null || still ? { x: 0, y: 0 } : { x: (x - 0.5) * 2, y: (0.5 - y) * 2 }
      stage.wake()
    },
    grab: () => {
      held = night > 0.5 ? 'moon' : 'sun'
    },
    pull: (y) => {
      const { camera } = stage
      v.set(0, 1 - y * 2, 0.5).unproject(camera).sub(camera.position)
      const at = camera.position.y + (v.y / v.z) * (-20 - camera.position.z)
      const top = high()
      night = held === 'moon' ? 1 - clamp((top.moon - at) / (top.moon - DOWN)) / 2 : clamp((top.sun - at) / (top.sun - DOWN)) / 2
      stage.wake()
      return night
    },
    release: () => {
      held = null
      stage.wake()
    },
    scroll: (p) => {
      scrolled = still ? 0 : clamp(p)
      stage.wake()
    },
    dispose: stage.dispose,
  }
}
