/** A page as it looks on a desk, with a phone standing in front. Pictures are in public/screens. */
export function Shots({ name, phone = true, names = false }: { name: string; phone?: boolean; names?: boolean }) {
  // Already cut to size, so the browser picks the file itself.
  return (
    <div className="shots" data-phone={phone} aria-hidden="true">
      <div className="shot shot-wide" style={names ? { viewTransitionName: 'project-wide' } : undefined}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/screens/${name}-wide-1440.webp`} srcSet={`/screens/${name}-wide-720.webp 720w, /screens/${name}-wide-1440.webp 1440w`} sizes="(min-width: 900px) 45vw, 85vw" width={1440} height={900} alt="" loading="lazy" decoding="async" />
      </div>
      {phone && (
      <div className="shot shot-phone" style={names ? { viewTransitionName: 'project-phone' } : undefined}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/screens/${name}-phone.webp`} width={540} height={1169} alt="" loading="lazy" decoding="async" />
      </div>
      )}
    </div>
  )
}
