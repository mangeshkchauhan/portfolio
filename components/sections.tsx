import { contact, hero, nav, site, skills } from '@/data/site'
import { CopyEmail } from './copy-email'
import { HeroHills } from './hero-hills'
import { Ridge } from './ridge'
import { ThemeSwitch } from './theme-switch'

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-heading">
      <HeroHills />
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

export function Skills() {
  return (
    <section className="skills" aria-labelledby="skills-heading">
      {/* The range the page goes down into, from here to the end. */}
      <Ridge sheet={2} className="ridge-far" />
      <Ridge sheet={5} className="ridge-mid" />
      <Ridge sheet={10} />
      <div className="wrap">
      <h2 id="skills-heading">{skills.heading}</h2>
      <dl>
        {skills.groups.map((g) => (
          <div key={g.name}>
            <dt>{g.name}</dt>
            <dd>{g.items}</dd>
          </div>
        ))}
      </dl>
      </div>
    </section>
  )
}

export function Contact() {
  return (
    <footer id="contact" className="contact" aria-labelledby="contact-heading">
      {/* The nearest hill from the top of the page, where this one ends. */}
      <Ridge sheet={12} />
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
