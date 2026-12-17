import { Career } from '@/components/career'
import { Lab } from '@/components/lab'
import { Projects } from '@/components/projects'
import { Contact, Hero, Skills } from '@/components/sections'

/** Once a day, so the career hill gets its next sheet when a month begins. */
export const revalidate = 86400

export default function Home() {
  const now = new Date()
  return (
    <>
      <main id="top">
        <Hero />
        <Career until={[now.getUTCFullYear(), now.getUTCMonth() + 1]} />
        <Lab />
        <Projects />
        <Skills />
      </main>
      <Contact />
    </>
  )
}
