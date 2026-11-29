import type { ReactNode } from 'react'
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
import './ShuttlePage.css'

const POLL_INTERVAL_MS = 10000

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
        <div className="shuttle-skeleton" role="status" aria-label="Loading shuttle status" />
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

      <section className="shuttle-panel" aria-label={`Shuttle ${data.identifier}`}>
        <div className="shuttle-visual">
          <span className="shuttle-kicker">Shuttle</span>
          <h2 className="shuttle-id">{data.identifier}</h2>
          <ShuttleIllustration status={data.status} />
          <p className={`shuttle-status is-${data.status}`}>
            <span className="status-icon" aria-hidden="true">
              {status.icon}
            </span>
            <span>
              <strong>{status.label}</strong>
              <small>{status.text}</small>
            </span>
          </p>
        </div>

        <div className="shuttle-readout">
          <RingGauge
            value={data.battery_percent}
            caption="battery"
            label={`Battery ${data.battery_percent}%, ${level.label.toLowerCase()}`}
            tone={level.tone}
            size="large"
          />
          <dl className="shuttle-facts">
            <div>
              <dt>Battery health</dt>
              <dd className={`is-${level.tone}`}>{level.label}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{status.label}</dd>
            </div>
            <div>
              <dt>Record updated</dt>
              <dd title={formatDateTime(data.updated_at)}>{formatRelative(data.updated_at, now)}</dd>
            </div>
          </dl>
          <p className="shuttle-note">
            These values are read from the warehouse database. The shuttle reports its own status, so it cannot be
            changed from this screen.
          </p>
        </div>
      </section>
    </>
  )
}
