import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { App, Button, Segmented } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { ApiError } from '../api/client'
import { fetchMap, unloadLocation, type StockChangeResult } from '../api/warehouse'
import { useAuth } from '../auth/useAuth'
import { LiveStatus } from '../components/LiveStatus'
import { PageHeader } from '../components/PageHeader'
import { ErrorState } from '../components/StatePanels'
import { FloorSummary } from '../components/map/FloorSummary'
import { LoadPalletModal } from '../components/map/LoadPalletModal'
import { LocationPanel } from '../components/map/LocationPanel'
import { MapLegend } from '../components/map/MapLegend'
import { WarehouseFloor, type FloorView } from '../components/map/WarehouseFloor'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { usePolling } from '../hooks/usePolling'
import type { MapCell, WarehouseMap } from '../types'
import './MapPage.css'

const POLL_INTERVAL_MS = 3000
const CHANGE_HIGHLIGHT_MS = 1600

function signature(map: WarehouseMap) {
  return new Map(map.cells.map((cell) => [cell.label, cell.pallet?.id ?? null]))
}

export function MapPage() {
  const { user } = useAuth()
  const { modal, message } = App.useApp()
  const isNarrow = useMediaQuery('(max-width: 640px)')
  const { data, error, updatedAt, refresh } = usePolling(fetchMap, POLL_INTERVAL_MS)

  const [selected, setSelected] = useState<string | null>(null)
  const [chosenView, setChosenView] = useState<FloorView | null>(null)
  const [loadOpen, setLoadOpen] = useState(false)
  const [loadDestination, setLoadDestination] = useState<string | null>(null)
  const [changed, setChanged] = useState<ReadonlySet<string>>(new Set())
  const previous = useRef<Map<string, number | null> | null>(null)

  const canOperate = user?.role === 'admin' || user?.role === 'technician'
  const view: FloorView = chosenView ?? (isNarrow ? 'top' : 'iso')

  useEffect(() => {
    if (!data) return
    const next = signature(data)
    const before = previous.current
    previous.current = next
    if (!before) return
    const differences = [...next].filter(([label, id]) => before.get(label) !== id).map(([label]) => label)
    if (!differences.length) return
    const show = window.setTimeout(() => setChanged(new Set(differences)), 0)
    const hide = window.setTimeout(() => setChanged(new Set()), CHANGE_HIGHLIGHT_MS)
    return () => {
      window.clearTimeout(show)
      window.clearTimeout(hide)
    }
  }, [data])

  const selectedCell = useMemo(
    () => data?.cells.find((cell) => cell.label === selected) ?? null,
    [data, selected],
  )
  const freeLocations = useMemo(
    () => data?.cells.filter((cell) => cell.kind === 'storage' && !cell.pallet).map((cell) => cell.label) ?? [],
    [data],
  )

  const openLoad = (destination: string | null) => {
    setLoadDestination(destination)
    setLoadOpen(true)
  }

  const handleLoaded = useCallback(
    (result: StockChangeResult) => {
      setLoadOpen(false)
      setSelected(result.pallet.location)
      refresh()
    },
    [refresh],
  )

  const confirmUnload = (cell: MapCell) => {
    const pallet = cell.pallet
    if (!pallet) return
    modal.confirm({
      title: `Unload ${pallet.pallet_number} from ${cell.label}?`,
      content:
        'The shuttle returns this pallet to A1 and it leaves warehouse stock. The location becomes free. This cannot be undone from the app.',
      okText: 'Unload to A1',
      okButtonProps: { danger: true },
      cancelText: 'Keep pallet',
      onOk: async () => {
        try {
          const result = await unloadLocation(cell.label)
          message.success(result.detail)
        } catch (caught) {
          const text = caught instanceof ApiError ? caught.message : 'The pallet could not be unloaded.'
          message.error(text)
        } finally {
          refresh()
        }
      },
    })
  }

  if (!data && error) {
    return (
      <>
        <PageHeader title="Floor map" />
        <ErrorState title="The floor map could not be loaded" error={error} onRetry={refresh} />
      </>
    )
  }

  return (
    <>
      <PageHeader
        title="Floor map"
        description="Every storage location on the 5 by 5 floor. Select a square to inspect its pallet."
        meta={data && <LiveStatus updatedAt={updatedAt} error={error} />}
        actions={
          canOperate && (
            <Button type="primary" icon={<PlusOutlined />} onClick={() => openLoad(null)} disabled={!data}>
              Load pallet
            </Button>
          )
        }
      />

      <div className="map-layout">
        <section className="map-canvas" aria-label="Warehouse floor">
          <div className="map-toolbar">
            <MapLegend />
            <Segmented<FloorView>
              value={view}
              onChange={setChosenView}
              options={[
                { label: '3D view', value: 'iso' },
                { label: 'Top view', value: 'top' },
              ]}
              aria-label="Floor view"
            />
          </div>
          {data ? (
            <WarehouseFloor
              cells={data.cells}
              selected={selected}
              changed={changed}
              view={view}
              onSelect={setSelected}
            />
          ) : (
            <div className="map-skeleton" aria-label="Loading the floor map" role="status" />
          )}
        </section>

        <aside className="map-side">
          {data ? (
            <FloorSummary summary={data.summary} />
          ) : (
            <div className="side-skeleton is-dark" role="status" aria-label="Loading occupancy" />
          )}
          <LocationPanel
            cell={selectedCell}
            canOperate={canOperate}
            onLoadHere={openLoad}
            onUnload={confirmUnload}
          />
        </aside>
      </div>

      {canOperate && (
        <LoadPalletModal
          open={loadOpen}
          destination={loadDestination}
          freeLocations={freeLocations}
          onClose={() => setLoadOpen(false)}
          onLoaded={handleLoaded}
        />
      )}
    </>
  )
}
