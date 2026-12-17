/**
 * A real page, standing up like a sheet of card. The picture is taller than its frame, and --pan
 * (0 to 1, set by whichever section it's in) moves down it.
 */
export function Screen({ src, size, url }: { src: string; size: readonly [number, number]; url?: string }) {
  // Already cut to size, so the browser picks the file itself.
  // eslint-disable-next-line @next/next/no-img-element
  const picture = <img src={`/screens/${src}-1280.webp`} srcSet={`/screens/${src}-720.webp 720w, /screens/${src}-1280.webp 1280w`} sizes="(min-width: 900px) 52vw, 92vw" width={size[0]} height={size[1]} alt="" loading="lazy" decoding="async" />
  return (
    <div className="screen">
      {/* The same link as the button beside it, so it's left out of the tab order. */}
      <a href={url} className="screen-face" tabIndex={-1} aria-hidden="true">
        {picture}
      </a>
    </div>
  )
}
