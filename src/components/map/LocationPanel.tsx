import { AnimatePresence, motion } from 'framer-motion'
import { Button } from 'antd'
import { AimOutlined, ExportOutlined, ImportOutlined, SwapOutlined } from '@ant-design/icons'
import type { MapCell } from '../../types'
import { useNow } from '../../hooks/useNow'
import { formatDateTime, formatNumber, formatRelative } from '../../utils/format'
import './LocationPanel.css'

interface Props {
  cell: MapCell | null
  canOperate: boolean
  onLoadHere: (label: string) => void
  onUnload: (cell: MapCell) => void
}

function Body({ cell, canOperate, onLoadHere, onUnload }: Props) {
  const now = useNow(30000)

  if (!cell) {
    return (
      <div className="location-empty">
        <span className="location-icon">
          <AimOutlined />
        </span>
        <h2>Select a location</h2>
        <p>Choose any square on the floor to see what is stored there.</p>
      </div>
    )
  }

  if (cell.kind === 'transfer') {
    return (
      <>
        <header className="location-head">
          <span className="location-chip is-transfer">
            <SwapOutlined /> Transfer point
          </span>
          <h2>{cell.label}</h2>
        </header>
        <p className="location-text">
          Pallets enter and leave the warehouse here. The shuttle brings a pallet to A1 when it is
          unloaded, and the pallet then leaves stock. A1 never holds stock.
        </p>
      </>
    )
  }

  const pallet = cell.pallet
  if (!pallet) {
    return (
      <>
        <header className="location-head">
          <span className="location-chip is-free">Free</span>
          <h2>{cell.label}</h2>
        </header>
        <p className="location-text">This storage location is empty and ready for a pallet.</p>
        {canOperate && (
          <Button type="primary" block icon={<ImportOutlined />} onClick={() => onLoadHere(cell.label)}>
            Load a pallet here
          </Button>
        )}
      </>
    )
  }

  return (
    <>
      <header className="location-head">
        <span className="location-chip is-occupied">Occupied</span>
        <h2>{cell.label}</h2>
      </header>
      <div className="pallet-hero">
        <span className="pallet-number">{pallet.pallet_number}</span>
        <span className="pallet-product">{pallet.product}</span>
      </div>
      <dl className="pallet-facts">
        <div>
          <dt>Quantity</dt>
          <dd className="tabular">{formatNumber(pallet.quantity)} units</dd>
        </div>
        <div>
          <dt>Barcode</dt>
          <dd className="tabular">{pallet.barcode}</dd>
        </div>
        <div>
          <dt>Loaded</dt>
          <dd title={formatDateTime(pallet.loaded_at)}>
            {formatRelative(pallet.loaded_at, now)}
            <span className="fact-sub">{formatDateTime(pallet.loaded_at)}</span>
          </dd>
        </div>
        <div>
          <dt>Loaded by</dt>
          <dd>{pallet.loaded_by ?? 'Not recorded'}</dd>
        </div>
      </dl>
      {canOperate && (
        <Button danger block icon={<ExportOutlined />} onClick={() => onUnload(cell)}>
          Unload to A1
        </Button>
      )}
    </>
  )
}

export function LocationPanel(props: Props) {
  const key = props.cell ? `${props.cell.label}-${props.cell.pallet?.id ?? 'empty'}` : 'none'

  return (
    <section className="location-panel" aria-live="polite" aria-label="Selected location">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={key}
          className="location-body"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
        >
          <Body {...props} />
        </motion.div>
      </AnimatePresence>
    </section>
  )
}
