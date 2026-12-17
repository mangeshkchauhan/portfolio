import Image from 'next/image'
import { contact, hero, lab, nav, projects, site, skills } from '@/data/site'
import { ridges, screenY, sheetZ, SHEETS } from '@/lib/hills'
import type { Training } from '@/lib/training'
import { CopyEmail } from './copy-email'
import { HeroHills } from './hero-hills'
import { PassModel } from './pass-model'
import { ThemeSwitch } from './theme-switch'

export function Hero({ training }: { training: Training }) {
  return (
    <section className="hero" aria-labelledby="hero-heading">
      <HeroHills training={training} />
      <header className="bar wrap">
        <a href="#top" className="name">
          {site.name}
        </a>
        <nav aria-label="Main">
          {nav.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
      </header>
      <div className="hero-words wrap">
        <h1 id="hero-heading">{hero.heading}</h1>
        <p className="lede">{hero.lede}</p>
      </div>
    </section>
  )
}

/** The lab's two peaks and star. */
function Mark() {
  return (
    <svg viewBox="0 0 432 212" fill="currentColor" aria-hidden="true" className="mark">
      <path d="M0 208 122 52Q147 24 172 52L230 124 194 168 152 114 79 208Z" />
      <path fillOpacity="0.6" d="M156 208 268 62Q293 36 318 62L430 208H366L292 120 226 208Z" />
      <path d="M373 4Q377 28 400 32 377 36 373 60 369 36 346 32 369 28 373 4Z" />
    </svg>
  )
}

export function Lab() {
  return (
    <section id="lab" className="lab" aria-labelledby="lab-heading">
      <div className="wrap">
        <div className="lab-head">
          <Mark />
          <h2 id="lab-heading">{lab.heading}</h2>
          <div>
            <p className="lede">{lab.lede}</p>
            <a href={lab.url} className="btn">
              {lab.cta}
            </a>
          </div>
        </div>
        <div className="lab-body">
          <div className="products">
            {lab.products.map((p) => (
              <article key={p.name}>
                <h3>
                  <a href={p.url}>{p.name}</a>
                </h3>
                <p className="what">{p.what}</p>
                <p>{p.how}</p>
                {'link' in p && p.link && (
                  <p>
                    <a className="link" href={p.link.href}>
                      {p.link.label}
                    </a>
                  </p>
                )}
              </article>
            ))}
            <p className="built">{lab.built}</p>
          </div>
          <PassModel />
        </div>
      </div>
      <figure className="photo">
        {/* Already cut to size, so the browser picks the file itself. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/photos/odari-1600.webp" srcSet="/photos/odari-960.webp 960w, /photos/odari-1600.webp 1600w, /photos/odari-2400.webp 2400w" sizes="100vw" width={2400} height={1800} alt={lab.pass.photoAlt} loading="lazy" />
        <figcaption className="wrap">{lab.pass.photoCaption}</figcaption>
      </figure>
    </section>
  )
}

export function Projects() {
  return (
    <section id="projects" className="projects wrap" aria-labelledby="projects-heading">
      <h2 id="projects-heading">{projects.heading}</h2>
      <ul>
        {projects.items.map((p) => (
          <li key={p.name}>
            <Image src={p.image} alt="" width={p.size[0]} height={p.size[1]} sizes="(min-width: 900px) 34rem, 92vw" />
            <div>
              <h3>{p.name}</h3>
              <p>{p.what}</p>
              {p.quote && (
                <blockquote>
                  <p>“{p.quote}”</p>
                  <cite>{p.name}</cite>
                </blockquote>
              )}
              <p className="meta">
                <span>{p.year}</span>
                {p.url && (
                  <a className="link" href={p.url} aria-label={`Visit ${p.name}`}>
                    Visit
                  </a>
                )}
                {p.source && (
                  <a className="link" href={p.source} aria-label={`Source code of ${p.name}`}>
                    Source
                  </a>
                )}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Skills() {
  return (
    <section className="skills wrap" aria-labelledby="skills-heading">
      <h2 id="skills-heading">{skills.heading}</h2>
      <dl>
        {skills.groups.map((g) => (
          <div key={g.name}>
            <dt>{g.name}</dt>
            <dd>{g.items}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export function Contact({ training }: { training: Training }) {
  const front = ridges(training.days, 1)[SHEETS - 1]
  const z = sheetZ(SHEETS - 1)
  return (
    <footer id="contact" className="contact" aria-labelledby="contact-heading">
      {/* The nearest hill from the top of the page, where this one ends. */}
      <svg viewBox="0 0 1000 120" preserveAspectRatio="none" aria-hidden="true">
        <polygon points={`0,121 ${front.map(([x, y]) => `${(x * 1000).toFixed(0)},${((screenY(y, z) - 0.74) * 560).toFixed(1)}`).join(' ')} 1000,121`} />
      </svg>
      <div className="contact-ground">
        <div className="wrap">
          <h2 id="contact-heading">{contact.heading}</h2>
          <p className="lede">{contact.body}</p>
          <p className="contact-actions">
            <a className="btn" href={`mailto:${site.email}`}>
              {site.email}
            </a>
            <CopyEmail email={site.email} />
          </p>
          <div className="contact-foot">
            <ul>
              {site.links.map((l) => (
                <li key={l.href}>
                  <a className="link" href={l.href}>
                    {l.label}
                  </a>
                </li>
              ))}
              <li>
                <a className="link" href={site.resume}>
                  Résumé (PDF)
                </a>
              </li>
            </ul>
            <ThemeSwitch className="link" />
          </div>
        </div>
      </div>
    </footer>
  )
}
