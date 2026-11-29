import type { OccupancySummary } from '../../types'
import { AnimatedNumber } from '../AnimatedNumber'
import './FloorSummary.css'

export function FloorSummary({ summary }: { summary: OccupancySummary }) {
  const slots = Array.from({ length: summary.total_storage }, (_, index) => index < summary.occupied)

  return (
    <section className="floor-summary" aria-label="Storage occupancy">
      <div className="summary-figures">
        <div className="summary-figure is-occupied">
          <span className="summary-label">Occupied</span>
          <AnimatedNumber value={summary.occupied} className="summary-value" />
        </div>
        <div className="summary-figure is-free">
          <span className="summary-label">Free</span>
          <AnimatedNumber value={summary.free} className="summary-value" />
        </div>
        <div className="summary-figure">
          <span className="summary-label">Capacity</span>
          <span className="summary-value tabular">{summary.total_storage}</span>
        </div>
      </div>
      <div
        className="summary-slots"
        role="img"
        aria-label={`${summary.occupied} of ${summary.total_storage} storage locations occupied`}
      >
        {slots.map((occupied, index) => (
          <span key={index} className={occupied ? 'is-occupied' : 'is-free'} />
        ))}
      </div>
    </section>
  )
}
