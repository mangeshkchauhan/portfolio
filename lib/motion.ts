export const prefersStill = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Runs `start` the first time the element comes near the view. Returns a way to call it off. */
export function whenNear(el: Element, start: () => void, margin = '600px') {
  const sight = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return
      sight.disconnect()
      start()
    },
    { rootMargin: margin },
  )
  sight.observe(el)
  return () => sight.disconnect()
}
