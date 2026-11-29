import { Fragment } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type { MapCell } from '../../types'
import './WarehouseFloor.css'

export type FloorView = 'iso' | 'top'

const COLUMNS = ['A', 'B', 'C', 'D', 'E']
const ROWS = [1, 2, 3, 4, 5]

interface Props {
  cells: MapCell[]
  selected: string | null
  changed: ReadonlySet<string>
  view: FloorView
  onSelect: (label: string) => void
}

function cellState(cell: MapCell) {
  if (cell.kind === 'transfer') return 'transfer'
  return cell.pallet ? 'occupied' : 'free'
}

const STATE_TEXT = { transfer: 'Transfer', occupied: 'Occupied', free: 'Free' }

function FloorCell({
  cell,
  selected,
  changed,
  onSelect,
}: {
  cell: MapCell
  selected: boolean
  changed: boolean
  onSelect: (label: string) => void
}) {
  const state = cellState(cell)
  const description =
    state === 'occupied'
      ? `${cell.label}, occupied by pallet ${cell.pallet?.pallet_number}, ${cell.pallet?.product}`
      : state === 'transfer'
        ? `${cell.label}, transfer point`
        : `${cell.label}, free storage location`

  return (
    <button
      type="button"
      className={`cell is-${state} ${selected ? 'is-selected' : ''} ${changed ? 'is-changed' : ''}`}
      onClick={() => onSelect(cell.label)}
      aria-pressed={selected}
      aria-label={description}
      data-testid={`cell-${cell.label}`}
      data-state={state}
    >
      <span className="cell-tile" />
      <AnimatePresence>
        {cell.pallet && (
          <motion.span
            key={cell.pallet.id}
            className="crate"
            initial={{ z: 70, opacity: 0 }}
            animate={{ z: 0, opacity: 1 }}
            exit={{ z: 90, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <i className="crate-face crate-top" />
            <i className="crate-face crate-front" />
            <i className="crate-face crate-back" />
            <i className="crate-face crate-left" />
            <i className="crate-face crate-right" />
          </motion.span>
        )}
      </AnimatePresence>
      <span className="cell-label" aria-hidden="true">
        <span className="billboard">
          <b>{cell.label}</b>
          <small>{STATE_TEXT[state]}</small>
        </span>
      </span>
    </button>
  )
}

export function WarehouseFloor({ cells, selected, changed, view, onSelect }: Props) {
  const byLabel = new Map(cells.map((cell) => [cell.label, cell]))

  return (
    <div className="floor-wrap">
      <div className={`floor-stage view-${view}`}>
        <div className="floor" role="group" aria-label="Warehouse floor, columns A to E and rows 1 to 5">
          <span className="axis" aria-hidden="true" />
          {COLUMNS.map((column) => (
            <span key={column} className="axis axis-column" aria-hidden="true">
              <span className="billboard">{column}</span>
            </span>
          ))}
          {ROWS.map((row) => (
            <Fragment key={row}>
              <span className="axis axis-row" aria-hidden="true">
                <span className="billboard">{row}</span>
              </span>
              {COLUMNS.map((column) => {
                const cell = byLabel.get(`${column}${row}`)
                if (!cell) return <span key={column} />
                return (
                  <FloorCell
                    key={cell.label}
                    cell={cell}
                    selected={selected === cell.label}
                    changed={changed.has(cell.label)}
                    onSelect={onSelect}
                  />
                )
              })}
            </Fragment>
          ))}
        </div>
      </div>
    </div>
  )
}
