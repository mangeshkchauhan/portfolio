import { NoToneMapping, PCFSoftShadowMap, PerspectiveCamera, Scene, SRGBColorSpace, WebGLRenderer, type Material, type Mesh } from 'three'

export type Theme = 'light' | 'dark'

export interface Stage {
  renderer: WebGLRenderer
  scene: Scene
  camera: PerspectiveCamera
  /** Draw again on the next frame. */
  wake: () => void
  dispose: () => void
}

/**
 * A canvas that only draws when something has changed. `frame` gets the seconds since the last one
 * and returns true while anything is still moving. Nothing is drawn off screen.
 */
export function createStage(
  canvas: HTMLCanvasElement,
  { fov, frame, resize }: { fov: number; frame: (dt: number) => boolean; resize: (width: number, height: number) => void },
): Stage {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.outputColorSpace = SRGBColorSpace
  renderer.toneMapping = NoToneMapping
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFSoftShadowMap
  const scene = new Scene()
  const camera = new PerspectiveCamera(fov, 1, 0.1, 120)

  let raf = 0
  let last = 0
  let visible = false
  const tick = (now: number) => {
    raf = 0
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60
    last = now
    const moving = frame(dt)
    renderer.render(scene, camera)
    if (moving) wake()
    else last = 0
  }
  const wake = () => {
    if (visible && !raf) raf = requestAnimationFrame(tick)
  }

  const fit = () => {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setPixelRatio(Math.min(w < 700 ? 2 : 1.75, window.devicePixelRatio))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    resize(w, h)
    wake()
  }
  const size = new ResizeObserver(fit)
  size.observe(canvas)
  const sight = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    wake()
  })
  sight.observe(canvas)

  return {
    renderer,
    scene,
    camera,
    wake,
    dispose: () => {
      cancelAnimationFrame(raf)
      size.disconnect()
      sight.disconnect()
      scene.traverse((o) => {
        const mesh = o as Mesh
        mesh.geometry?.dispose()
        for (const m of [mesh.material].flat().filter(Boolean) as Material[]) m.dispose()
      })
      renderer.dispose()
    },
  }
}

/** Moves a value towards its target at the same speed whatever the frame rate. */
export const ease = (from: number, to: number, speed: number, dt: number) => (Math.abs(to - from) < 1e-4 ? to : to + (from - to) * Math.exp(-speed * dt))
