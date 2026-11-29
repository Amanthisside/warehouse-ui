import { ExportOutlined, ImportOutlined } from '@ant-design/icons'
import type { ActivityEvent } from '../../types'
import { useNow } from '../../hooks/useNow'
import { formatDateTime, formatNumber, formatRelative } from '../../utils/format'
import './ActivityFeed.css'

interface Props {
  events: ActivityEvent[]
  onOpenPallet: (id: number) => void
}

export function ActivityFeed({ events, onOpenPallet }: Props) {
  const now = useNow(30000)

  return (
    <section className="activity-panel" aria-labelledby="activity-title">
      <h2 id="activity-title">Recent activity</h2>
      {events.length === 0 ? (
        <p className="activity-empty">No pallets have been loaded or unloaded yet.</p>
      ) : (
        <ol className="activity-list">
          {events.map((event) => (
            <li key={event.id}>
              <button type="button" className="activity-item" onClick={() => onOpenPallet(event.pallet_id)}>
                <span className={`activity-icon is-${event.action}`} aria-hidden="true">
                  {event.action === 'load' ? <ImportOutlined /> : <ExportOutlined />}
                </span>
                <span className="activity-text">
                  <span>
                    <strong>{event.pallet_number}</strong>{' '}
                    {event.action === 'load' ? (
                      <>
                        loaded to <strong>{event.location}</strong>
                      </>
                    ) : (
                      <>
                        unloaded from <strong>{event.location}</strong> to A1
                      </>
                    )}
                  </span>
                  <small>
                    {event.product}, {formatNumber(event.quantity)} units
                    {event.performed_by ? `, by ${event.performed_by}` : ''}
                  </small>
                </span>
                <time dateTime={event.occurred_at} title={formatDateTime(event.occurred_at)}>
                  {formatRelative(event.occurred_at, now)}
                </time>
              </button>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
