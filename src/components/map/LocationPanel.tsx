import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import { Button } from 'antd'
import { AimOutlined, ExportOutlined, ImportOutlined, SwapOutlined } from '@ant-design/icons'
import type { MapCell } from '../../types'
import { useNow } from '../../hooks/useNow'
import { formatDateTime, formatNumber, formatRelative } from '../../utils/format'

interface Props {
  cell: MapCell | null
  canOperate: boolean
  onLoadHere: (label: string) => void
  onUnload: (cell: MapCell) => void
}

const CHIP = 'inline-flex items-center gap-1.5 rounded-md px-[9px] py-1 text-xs font-bold tracking-[0.04em] uppercase'
const HEADING = 'text-[32px] leading-none font-light tracking-[-0.02em]'
const FACT_ROW = 'flex justify-between gap-4 border-b border-line py-2.5 last:border-b-0'

function Body({ cell, canOperate, onLoadHere, onUnload }: Props) {
  const now = useNow(30000)

  if (!cell) {
    return (
      <div className="grid justify-items-start gap-2">
        <span className="grid size-10 place-items-center rounded-[10px] bg-accent-tint text-lg text-accent">
          <AimOutlined />
        </span>
        <h2 className="text-lg tracking-[-0.02em]">Select a location</h2>
        <p className="leading-[1.55] text-muted">Choose any square on the floor to see what is stored there.</p>
      </div>
    )
  }

  if (cell.kind === 'transfer') {
    return (
      <>
        <header className="flex items-center justify-between gap-3">
          <span className={clsx(CHIP, 'bg-signal-tint text-signal-ink')}>
            <SwapOutlined /> Transfer point
          </span>
          <h2 className={HEADING}>{cell.label}</h2>
        </header>
        <p className="leading-[1.55] text-muted">
          Pallets enter and leave the warehouse here. The shuttle brings a pallet to A1 when it is unloaded, and the
          pallet then leaves stock. A1 never holds stock.
        </p>
      </>
    )
  }

  const pallet = cell.pallet
  if (!pallet) {
    return (
      <>
        <header className="flex items-center justify-between gap-3">
          <span className={clsx(CHIP, 'bg-free-tint text-free-ink')}>Free</span>
          <h2 className={HEADING}>{cell.label}</h2>
        </header>
        <p className="leading-[1.55] text-muted">This storage location is empty and ready for a pallet.</p>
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
      <header className="flex items-center justify-between gap-3">
        <span className={clsx(CHIP, 'bg-occupied-tint text-occupied-ink')}>Occupied</span>
        <h2 className={HEADING}>{cell.label}</h2>
      </header>
      <div className="grid gap-0.5 rounded-lg bg-kraft-wash bg-[image:linear-gradient(90deg,transparent_0_calc(100%_-_6px),var(--kraft-front)_calc(100%_-_6px))] px-4 py-3.5">
        <span className="text-xl font-bold tracking-[-0.01em]">{pallet.pallet_number}</span>
        <span className="text-ink-soft">{pallet.product}</span>
      </div>
      <dl className="grid">
        <div className={FACT_ROW}>
          <dt className="text-muted">Quantity</dt>
          <dd className="grid justify-items-end text-right font-semibold tabular-nums">{formatNumber(pallet.quantity)} units</dd>
        </div>
        <div className={FACT_ROW}>
          <dt className="text-muted">Barcode</dt>
          <dd className="grid justify-items-end text-right font-semibold tabular-nums">{pallet.barcode}</dd>
        </div>
        <div className={FACT_ROW}>
          <dt className="text-muted">Loaded</dt>
          <dd className="grid justify-items-end text-right font-semibold" title={formatDateTime(pallet.loaded_at)}>
            {formatRelative(pallet.loaded_at, now)}
            <span className="text-xs font-normal text-muted">{formatDateTime(pallet.loaded_at)}</span>
          </dd>
        </div>
        <div className={FACT_ROW}>
          <dt className="text-muted">Loaded by</dt>
          <dd className="grid justify-items-end text-right font-semibold">{pallet.loaded_by ?? 'Not recorded'}</dd>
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
    <section className="rounded-[10px] border border-line bg-surface p-5" aria-live="polite" aria-label="Selected location">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={key}
          className="grid gap-4"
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
