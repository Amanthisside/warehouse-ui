import type { DashboardData } from '../../types'
import clsx from 'clsx'
import { useNow } from '../../hooks/useNow'
import { formatRelative } from '../../utils/format'
import { AnimatedNumber } from '../AnimatedNumber'
import { RingGauge } from '../RingGauge'

const FACT_BORDER: Record<string, string> = {
  plain: 'border-panel-3',
  accent: 'border-[#4f9db1]',
  signal: 'border-signal',
}

export function OverviewBand({ current }: { current: DashboardData['current'] }) {
  const now = useNow(60000)

  const facts = [
    { label: 'Units in stock', value: current.total_units },
    { label: 'Products', value: current.distinct_products },
    { label: 'Loaded today', value: current.loaded_today, tone: 'accent' },
    { label: 'Unloaded today', value: current.unloaded_today, tone: 'signal' },
  ]

  return (
    <section
      className="grid grid-cols-1 items-center justify-items-start gap-[clamp(20px,3vw,40px)] rounded-[10px] bg-panel bg-[image:radial-gradient(ellipse_60%_90%_at_0%_100%,rgba(194,78,46,0.22),transparent_70%),radial-gradient(ellipse_50%_80%_at_100%_0%,rgba(201,122,10,0.16),transparent_70%)] p-[clamp(20px,3vw,32px)] text-white min-[561px]:grid-cols-[minmax(0,1fr)_auto] min-[561px]:justify-items-stretch min-[1101px]:grid-cols-[minmax(0,1.2fr)_auto_minmax(0,1.4fr)]"
      aria-label="Current statistics"
    >
      <div>
        <span className="text-xs font-semibold tracking-[0.08em] text-panel-soft uppercase">Occupied right now</span>
        <p className="mt-1.5 mb-2.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <AnimatedNumber value={current.occupied} className="text-[clamp(56px,7vw,84px)] leading-[0.95] font-extralight tracking-[-0.04em]" />
          <span className="text-[15px] text-panel-soft">of {current.total_storage} storage locations</span>
        </p>
        <p className="mb-3 flex items-center gap-2 text-[15px] text-white">
          <span className="size-2.5 rounded-[3px] bg-free-data" aria-hidden="true" />
          <AnimatedNumber value={current.free} className="font-semibold" /> free right now
        </p>
        {current.oldest_pallet ? (
          <p className="max-w-[340px] text-[13px] leading-[1.55] text-panel-soft [&_strong]:font-semibold [&_strong]:text-kraft-top">
            Longest stored: <strong>{current.oldest_pallet.pallet_number}</strong> at{' '}
            <strong>{current.oldest_pallet.location}</strong>, loaded {formatRelative(current.oldest_pallet.loaded_at, now)}
          </p>
        ) : (
          <p className="max-w-[340px] text-[13px] leading-[1.55] text-panel-soft">The warehouse is empty.</p>
        )}
      </div>

      <RingGauge
        value={current.utilisation_percent}
        decimals={1}
        caption="% in use"
        label={`${current.utilisation_percent}% of storage in use`}
        tone="signal"
      />

      <dl className="grid w-full grid-cols-2 gap-x-6 gap-y-[18px] min-[561px]:max-[1100px]:col-span-full">
        {facts.map((fact) => (
          <div key={fact.label} className={clsx('border-l-2 pl-3', FACT_BORDER[fact.tone ?? 'plain'])}>
            <dt className="text-xs text-panel-soft">{fact.label}</dt>
            <dd className="mt-0.5 text-2xl font-light tracking-[-0.01em]">
              <AnimatedNumber value={fact.value} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
