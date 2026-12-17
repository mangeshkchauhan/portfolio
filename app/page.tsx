import { Career } from '@/components/career'
import { Contact, Hero, Lab, Projects, Skills } from '@/components/sections'
import { getTraining } from '@/lib/training'

export default async function Home() {
  const training = await getTraining()
  // The last day of training is also the date on the career hill, so it grows without a rebuild.
  const [year, month] = training.days[training.days.length - 1][0].split('-').map(Number)
  return (
    <>
      <main id="top">
        <Hero training={training} />
        <Career until={[year, month]} />
        <Lab />
        <Projects />
        <Skills />
      </main>
      <Contact training={training} />
    </>
  )
}
