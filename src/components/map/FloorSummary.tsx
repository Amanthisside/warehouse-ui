import clsx from 'clsx'
import type { OccupancySummary } from '../../types'
import { AnimatedNumber } from '../AnimatedNumber'

const LABEL =
  'flex items-center gap-1.5 text-xs font-semibold tracking-[0.04em] text-panel-soft uppercase'
const VALUE = 'text-[clamp(28px,3vw,36px)] leading-[1.1] font-light tracking-[-0.02em]'

export function FloorSummary({ summary }: { summary: OccupancySummary }) {
  const slots = Array.from({ length: summary.total_storage }, (_, index) => index < summary.occupied)

  return (
    <section
      className="grid gap-4 rounded-[10px] bg-panel bg-[image:radial-gradient(ellipse_80%_60%_at_100%_0%,rgba(201,122,10,0.16),transparent_70%)] p-5 text-white"
      aria-label="Storage occupancy"
    >
      <div className="grid grid-cols-3 gap-3">
        <div className="grid gap-0.5">
          <span className={clsx(LABEL, 'before:size-[9px] before:rounded-[2px] before:bg-occupied-data')}>Occupied</span>
          <AnimatedNumber value={summary.occupied} className={VALUE} />
        </div>
        <div className="grid gap-0.5">
          <span className={clsx(LABEL, 'before:size-[9px] before:rounded-[2px] before:bg-free-data')}>Free</span>
          <AnimatedNumber value={summary.free} className={VALUE} />
        </div>
        <div className="grid gap-0.5">
          <span className={LABEL}>Capacity</span>
          <span className={clsx(VALUE, 'tabular-nums')}>{summary.total_storage}</span>
        </div>
      </div>
      <div
        className="grid h-2.5 grid-cols-[repeat(24,minmax(0,1fr))] gap-0.5"
        role="img"
        aria-label={`${summary.occupied} of ${summary.total_storage} storage locations occupied`}
      >
        {slots.map((occupied, index) => (
          <span key={index} className={clsx('rounded-[2px]', occupied ? 'bg-occupied-data' : 'bg-free-data/45')} />
        ))}
      </div>
    </section>
  )
}
