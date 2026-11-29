import { useEffect, useState } from 'react'
import { Alert, Drawer, Skeleton } from 'antd'
import { ExportOutlined, ImportOutlined } from '@ant-design/icons'
import { fetchPallet } from '../../api/warehouse'
import type { PalletDetail } from '../../types'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { formatDateTime, formatNumber } from '../../utils/format'
import './PalletDrawer.css'

interface Props {
  palletId: number | null
  onClose: () => void
}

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
        <div className="pallet-drawer">
          <span className={`drawer-status is-${current.status}`}>
            {current.status === 'stored' ? `In stock at ${current.location}` : 'Unloaded, no longer in stock'}
          </span>
          <dl className="drawer-facts">
            <div>
              <dt>Product</dt>
              <dd>{current.product}</dd>
            </div>
            <div>
              <dt>Quantity</dt>
              <dd className="tabular">{formatNumber(current.quantity)} units</dd>
            </div>
            <div>
              <dt>Barcode</dt>
              <dd className="tabular">{current.barcode}</dd>
            </div>
            <div>
              <dt>Storage location</dt>
              <dd>{current.location}</dd>
            </div>
          </dl>

          <h3>History</h3>
          <ol className="drawer-history">
            {current.history.map((event) => (
              <li key={`${event.action}-${event.occurred_at}`} className={`is-${event.action}`}>
                <span className="history-icon" aria-hidden="true">
                  {event.action === 'load' ? <ImportOutlined /> : <ExportOutlined />}
                </span>
                <div>
                  <strong>
                    {event.action === 'load' ? `Loaded to ${event.location}` : `Unloaded from ${event.location} to A1`}
                  </strong>
                  <span>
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
