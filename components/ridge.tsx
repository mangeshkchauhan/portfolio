import { ridges } from '@/lib/hills'

const lines = ridges(80)

/** One ridge from the opening, as the top edge of a sheet. */
export function Ridge({ sheet, className = '' }: { sheet: number; className?: string }) {
  const line = lines[sheet].filter(([x]) => x > -0.02 && x < 1.02)
  const heights = line.map(([, y]) => y)
  const [low, high] = [Math.min(...heights), Math.max(...heights)]
  return (
    <svg className={`ridge ${className}`} viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
      <polygon points={`-20,400 ${line.map(([x, y]) => `${(x * 1000).toFixed(0)},${(4 + (1 - (y - low) / (high - low)) * 84).toFixed(1)}`).join(' ')} 1020,400`} />
    </svg>
  )
}
