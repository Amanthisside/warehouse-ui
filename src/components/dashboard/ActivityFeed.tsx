import { ExportOutlined, ImportOutlined } from '@ant-design/icons'
import clsx from 'clsx'
import type { ActivityEvent } from '../../types'
import { useNow } from '../../hooks/useNow'
import { formatDateTime, formatNumber, formatRelative } from '../../utils/format'

interface Props {
  events: ActivityEvent[]
  onOpenPallet: (id: number) => void
}

export function ActivityFeed({ events, onOpenPallet }: Props) {
  const now = useNow(30000)

  return (
    <section
      className="flex min-w-0 flex-col rounded-[10px] border border-line bg-surface px-[clamp(12px,2vw,20px)] py-[clamp(16px,2.4vw,24px)]"
      aria-labelledby="activity-title"
    >
      <h2 id="activity-title" className="mb-2.5 ml-1 text-[17px] tracking-[-0.01em]">Recent activity</h2>
      {events.length === 0 ? (
        <p className="mx-1 text-muted">No pallets have been loaded or unloaded yet.</p>
      ) : (
        <ol className="m-0 list-none p-0">
          {events.map((event) => (
            <li key={event.id}>
              <button
                type="button"
                className="grid w-full cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-lg px-1.5 py-[9px] text-left transition-colors hover:bg-hover motion-reduce:transition-none"
                onClick={() => onOpenPallet(event.pallet_id)}
              >
                <span
                  className={clsx(
                    'grid size-8 place-items-center rounded-lg text-[15px]',
                    event.action === 'load' ? 'bg-accent-tint text-accent' : 'bg-signal-tint text-signal-ink',
                  )}
                  aria-hidden="true"
                >
                  {event.action === 'load' ? <ImportOutlined /> : <ExportOutlined />}
                </span>
                <span className="grid min-w-0 leading-[1.35]">
                  <span className="text-sm">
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
                  <small className="truncate text-xs text-muted">
                    {event.product}, {formatNumber(event.quantity)} units
                    {event.performed_by ? `, by ${event.performed_by}` : ''}
                  </small>
                </span>
                <time
                  className="text-xs whitespace-nowrap text-muted"
                  dateTime={event.occurred_at}
                  title={formatDateTime(event.occurred_at)}
                >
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
