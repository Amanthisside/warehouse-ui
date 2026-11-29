import type { DashboardData } from '../../types'
import { useNow } from '../../hooks/useNow'
import { formatRelative } from '../../utils/format'
import { AnimatedNumber } from '../AnimatedNumber'
import { RingGauge } from '../RingGauge'
import './OverviewBand.css'

export function OverviewBand({ current }: { current: DashboardData['current'] }) {
  const now = useNow(60000)

  const facts = [
    { label: 'Units in stock', value: current.total_units },
    { label: 'Products', value: current.distinct_products },
    { label: 'Loaded today', value: current.loaded_today, tone: 'accent' },
    { label: 'Unloaded today', value: current.unloaded_today, tone: 'signal' },
  ]

  return (
    <section className="overview-band" aria-label="Current statistics">
      <div className="overview-hero">
        <span className="overview-kicker">Occupied right now</span>
        <p className="overview-headline">
          <AnimatedNumber value={current.occupied} className="overview-big" />
          <span className="overview-of">of {current.total_storage} storage locations</span>
        </p>
        <p className="overview-free">
          <span className="free-mark" aria-hidden="true" />
          <AnimatedNumber value={current.free} className="overview-free-value" /> free right now
        </p>
        {current.oldest_pallet ? (
          <p className="overview-note">
            Longest stored: <strong>{current.oldest_pallet.pallet_number}</strong> at{' '}
            <strong>{current.oldest_pallet.location}</strong>, loaded {formatRelative(current.oldest_pallet.loaded_at, now)}
          </p>
        ) : (
          <p className="overview-note">The warehouse is empty.</p>
        )}
      </div>

      <RingGauge
        value={current.utilisation_percent}
        decimals={1}
        caption="% in use"
        label={`${current.utilisation_percent}% of storage in use`}
        tone="signal"
      />

      <dl className="overview-facts">
        {facts.map((fact) => (
          <div key={fact.label} className={fact.tone ? `is-${fact.tone}` : undefined}>
            <dt>{fact.label}</dt>
            <dd>
              <AnimatedNumber value={fact.value} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
