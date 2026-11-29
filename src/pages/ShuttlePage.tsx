import type { ReactNode } from 'react'
import clsx from 'clsx'
import {
  PauseCircleOutlined,
  SwapOutlined,
  ThunderboltOutlined,
  ToolOutlined,
} from '@ant-design/icons'
import { fetchShuttle } from '../api/warehouse'
import { LiveStatus } from '../components/LiveStatus'
import { PageHeader } from '../components/PageHeader'
import { RingGauge, type GaugeTone } from '../components/RingGauge'
import { ErrorState } from '../components/StatePanels'
import { ShuttleIllustration } from '../components/shuttle/ShuttleIllustration'
import { useNow } from '../hooks/useNow'
import { usePolling } from '../hooks/usePolling'
import type { ShuttleStatus } from '../types'
import { formatDateTime, formatRelative } from '../utils/format'

const POLL_INTERVAL_MS = 10000

const FACT_ROW = 'flex justify-between gap-4 border-b border-line py-[11px]'

const STATUS_ICON_STYLE: Record<ShuttleStatus, string> = {
  idle: 'bg-panel-3 text-panel-soft',
  moving: 'bg-[rgba(79,157,177,0.22)] text-[#8fd0e0]',
  charging: 'bg-[rgba(201,122,10,0.22)] text-[#f0b347]',
  maintenance: 'bg-[rgba(194,78,46,0.24)] text-[#f19a80]',
}

const BATTERY_TEXT: Record<GaugeTone, string> = {
  free: 'text-free-ink',
  signal: 'text-signal-ink',
  occupied: 'text-occupied-ink',
  accent: 'text-accent',
}

const STATUS: Record<ShuttleStatus, { label: string; icon: ReactNode; text: string }> = {
  idle: { label: 'Idle', icon: <PauseCircleOutlined />, text: 'Parked and ready for the next transfer.' },
  moving: { label: 'Moving', icon: <SwapOutlined />, text: 'Carrying a pallet between A1 and a storage location.' },
  charging: { label: 'Charging', icon: <ThunderboltOutlined />, text: 'Connected to its charger.' },
  maintenance: { label: 'Maintenance', icon: <ToolOutlined />, text: 'Out of service until maintenance is complete.' },
}

function batteryLevel(percent: number): { label: string; tone: GaugeTone } {
  if (percent < 20) return { label: 'Critical', tone: 'occupied' }
  if (percent < 50) return { label: 'Low', tone: 'signal' }
  return { label: 'Healthy', tone: 'free' }
}

export function ShuttlePage() {
  const { data, error, updatedAt, refresh } = usePolling(fetchShuttle, POLL_INTERVAL_MS)
  const now = useNow(30000)

  if (!data && error) {
    return (
      <>
        <PageHeader title="Shuttle" />
        <ErrorState title="Shuttle status could not be loaded" error={error} onRetry={refresh} />
      </>
    )
  }

  if (!data) {
    return (
      <>
        <PageHeader title="Shuttle" />
        <div className="skeleton h-[420px] rounded-[10px]" role="status" aria-label="Loading shuttle status" />
      </>
    )
  }

  const status = STATUS[data.status]
  const level = batteryLevel(data.battery_percent)

  return (
    <>
      <PageHeader
        title="Shuttle"
        description="The shuttle moves pallets between the A1 transfer point and storage locations."
        meta={<LiveStatus updatedAt={updatedAt} error={error} />}
      />

      <section
        className="grid grid-cols-1 overflow-hidden rounded-[10px] border border-line min-[901px]:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]"
        aria-label={`Shuttle ${data.identifier}`}
      >
        <div className="grid content-start gap-1 bg-panel bg-[image:radial-gradient(ellipse_70%_60%_at_60%_60%,rgba(79,157,177,0.18),transparent_70%)] p-[clamp(20px,3vw,36px)] text-white">
          <span className="text-xs font-semibold tracking-[0.08em] text-panel-soft uppercase">Shuttle</span>
          <h2 className="text-[clamp(40px,5vw,60px)] leading-none font-extralight tracking-[-0.03em]">{data.identifier}</h2>
          <ShuttleIllustration status={data.status} />
          <p className="flex items-center gap-3.5 rounded-[10px] bg-white/6 px-4 py-3.5">
            <span
              className={clsx('grid size-10 place-items-center rounded-[10px] text-lg', STATUS_ICON_STYLE[data.status])}
              aria-hidden="true"
            >
              {status.icon}
            </span>
            <span className="grid gap-0.5">
              <strong>{status.label}</strong>
              <small className="text-[13px] text-panel-soft">{status.text}</small>
            </span>
          </p>
        </div>

        <div className="grid content-center justify-items-center gap-5 bg-surface p-[clamp(20px,3vw,36px)]">
          <RingGauge
            value={data.battery_percent}
            caption="battery"
            label={`Battery ${data.battery_percent}%, ${level.label.toLowerCase()}`}
            tone={level.tone}
            size="large"
            surface="light"
          />
          <dl className="w-full max-w-[360px]">
            <div className={FACT_ROW}>
              <dt className="text-muted">Battery health</dt>
              <dd className={clsx('font-semibold', BATTERY_TEXT[level.tone])}>{level.label}</dd>
            </div>
            <div className={FACT_ROW}>
              <dt className="text-muted">Status</dt>
              <dd className="font-semibold">{status.label}</dd>
            </div>
            <div className={FACT_ROW}>
              <dt className="text-muted">Record updated</dt>
              <dd className="font-semibold" title={formatDateTime(data.updated_at)}>{formatRelative(data.updated_at, now)}</dd>
            </div>
          </dl>
          <p className="max-w-[360px] text-[13px] leading-[1.55] text-muted">
            These values are read from the warehouse database. The shuttle reports its own status, so it cannot be
            changed from this screen.
          </p>
        </div>
      </section>
    </>
  )
}
