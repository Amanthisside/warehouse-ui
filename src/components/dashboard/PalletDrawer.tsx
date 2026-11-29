import { useEffect, useState } from 'react'
import clsx from 'clsx'
import { Alert, Drawer, Skeleton } from 'antd'
import { ExportOutlined, ImportOutlined } from '@ant-design/icons'
import { fetchPallet } from '../../api/warehouse'
import type { PalletDetail } from '../../types'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { formatDateTime, formatNumber } from '../../utils/format'

interface Props {
  palletId: number | null
  onClose: () => void
}

const FACT_ROW = 'flex justify-between gap-4 border-b border-line py-2.5'

export function PalletDrawer({ palletId, onClose }: Props) {
  const isNarrow = useMediaQuery('(max-width: 560px)')
  const [pallet, setPallet] = useState<PalletDetail | null>(null)
  const [failure, setFailure] = useState<{ id: number; message: string } | null>(null)

  useEffect(() => {
    if (palletId === null) return
    const controller = new AbortController()
    fetchPallet(palletId, controller.signal)
      .then(setPallet)
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return
        setFailure({ id: palletId, message: error instanceof Error ? error.message : 'This pallet could not be loaded.' })
      })
    return () => controller.abort()
  }, [palletId])

  const current = pallet && pallet.id === palletId ? pallet : null
  const failed = failure && failure.id === palletId ? failure : null

  return (
    <Drawer
      open={palletId !== null}
      onClose={onClose}
      title={current ? current.pallet_number : 'Pallet details'}
      size={isNarrow ? '100%' : 420}
      destroyOnHidden
    >
      {failed && <Alert type="error" showIcon title={failed.message} />}
      {!current && !failed && <Skeleton active paragraph={{ rows: 6 }} />}
      {current && (
        <div className="grid gap-[18px]">
          <span
            className={clsx(
              'justify-self-start rounded-md px-2.5 py-[5px] text-[13px] font-semibold',
              current.status === 'stored' ? 'bg-occupied-tint text-occupied-ink' : 'bg-signal-tint text-signal-ink',
            )}
          >
            {current.status === 'stored' ? `In stock at ${current.location}` : 'Unloaded, no longer in stock'}
          </span>
          <dl className="grid">
            <div className={FACT_ROW}>
              <dt className="text-muted">Product</dt>
              <dd className="text-right font-semibold">{current.product}</dd>
            </div>
            <div className={FACT_ROW}>
              <dt className="text-muted">Quantity</dt>
              <dd className="text-right font-semibold tabular-nums">{formatNumber(current.quantity)} units</dd>
            </div>
            <div className={FACT_ROW}>
              <dt className="text-muted">Barcode</dt>
              <dd className="text-right font-semibold tabular-nums">{current.barcode}</dd>
            </div>
            <div className={FACT_ROW}>
              <dt className="text-muted">Storage location</dt>
              <dd className="text-right font-semibold">{current.location}</dd>
            </div>
          </dl>

          <h3 className="mt-1 text-[15px]">History</h3>
          <ol className="grid gap-1">
            {current.history.map((event) => (
              <li
                key={`${event.action}-${event.occurred_at}`}
                className="relative grid grid-cols-[auto_1fr] gap-3 pb-4 not-last:after:absolute not-last:after:top-[34px] not-last:after:bottom-0.5 not-last:after:left-[15px] not-last:after:w-0.5 not-last:after:bg-line"
              >
                <span
                  className={clsx(
                    'grid size-8 place-items-center rounded-lg',
                    event.action === 'load' ? 'bg-accent-tint text-accent' : 'bg-signal-tint text-signal-ink',
                  )}
                  aria-hidden="true"
                >
                  {event.action === 'load' ? <ImportOutlined /> : <ExportOutlined />}
                </span>
                <div className="grid gap-0.5">
                  <strong>
                    {event.action === 'load' ? `Loaded to ${event.location}` : `Unloaded from ${event.location} to A1`}
                  </strong>
                  <span className="text-[13px] text-muted">
                    {formatDateTime(event.occurred_at)}
                    {event.performed_by ? `, by ${event.performed_by}` : ''}
                  </span>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </Drawer>
  )
}
