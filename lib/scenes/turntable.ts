/**
 * Lets a model be turned by dragging sideways. Up and down still scroll the page. Reports a click
 * only when the pointer hasn't travelled.
 */
export function turntable(canvas: HTMLCanvasElement, { turn, click, hover }: { turn: (radians: number) => void; click?: (x: number, y: number) => void; hover?: (x: number, y: number) => void }) {
  let held: { x: number; y: number; far: number } | null = null
  canvas.style.touchAction = 'pan-y'
  const at = (e: PointerEvent): [number, number] => {
    const r = canvas.getBoundingClientRect()
    return [((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2]
  }
  const down = (e: PointerEvent) => {
    held = { x: e.clientX, y: e.clientY, far: 0 }
    canvas.setPointerCapture(e.pointerId)
  }
  const move = (e: PointerEvent) => {
    if (!held) return e.pointerType === 'mouse' ? hover?.(...at(e)) : undefined
    const dx = e.clientX - held.x
    held.far += Math.abs(dx) + Math.abs(e.clientY - held.y)
    held.x = e.clientX
    held.y = e.clientY
    turn((dx / canvas.clientWidth) * Math.PI * 1.3)
  }
  const up = (e: PointerEvent) => {
    if (held && held.far < 6 && e.type === 'pointerup') click?.(...at(e))
    held = null
  }
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('pointercancel', up)
  return () => {
    canvas.removeEventListener('pointerdown', down)
    canvas.removeEventListener('pointermove', move)
    canvas.removeEventListener('pointerup', up)
    canvas.removeEventListener('pointercancel', up)
  }
}
