import snapshot from '@/data/training.json'

/** One day: the date, fitness (a 42-day average of training load) and load (a 7-day average). */
export type Day = readonly [day: string, fitness: number, load: number]
export type Training = { days: readonly Day[]; live: boolean }

const JOURNAL = 'https://coach.milemarkerlabs.com/api/journal/mangesh'

/**
 * My last 90 days from Coach's public journal, asked for again at most once an hour. When Coach
 * can't be reached the page uses the copy in data/training.json, and says so.
 */
export async function getTraining(): Promise<Training> {
  try {
    const res = await fetch(JOURNAL, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(6000) })
    if (!res.ok) throw new Error(`Coach answered ${res.status}`)
    const body = (await res.json()) as { fitness?: { day: string; fitness: number; fatigue: number }[] }
    const days = (body.fitness ?? [])
      .filter((d) => Number.isFinite(d.fitness) && Number.isFinite(d.fatigue))
      .map((d): Day => [d.day, d.fitness, d.fatigue])
    if (days.length < 30) throw new Error('Too few days to draw')
    return { days, live: true }
  } catch {
    return { days: snapshot as unknown as Day[], live: false }
  }
}
