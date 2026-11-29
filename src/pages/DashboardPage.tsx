import { useState } from 'react'
import { fetchDashboard } from '../api/warehouse'
import { LiveStatus } from '../components/LiveStatus'
import { PageHeader } from '../components/PageHeader'
import { ErrorState } from '../components/StatePanels'
import { ActivityFeed } from '../components/dashboard/ActivityFeed'
import { OccupancyChart } from '../components/dashboard/OccupancyChart'
import { OverviewBand } from '../components/dashboard/OverviewBand'
import { PalletDrawer } from '../components/dashboard/PalletDrawer'
import { PalletInventory } from '../components/dashboard/PalletInventory'
import { usePolling } from '../hooks/usePolling'

const POLL_INTERVAL_MS = 5000

export function DashboardPage() {
  const { data, error, updatedAt, refresh } = usePolling(fetchDashboard, POLL_INTERVAL_MS)
  const [openPallet, setOpenPallet] = useState<number | null>(null)

  if (!data && error) {
    return (
      <>
        <PageHeader title="Dashboard" />
        <ErrorState title="The dashboard could not be loaded" error={error} onRetry={refresh} />
      </>
    )
  }

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="A read-only view of occupancy, stock and recent pallet movements."
        meta={data && <LiveStatus updatedAt={updatedAt} error={error} />}
      />

      {data ? (
        <div className="grid grid-cols-1 gap-5">
          <OverviewBand current={data.current} />
          <div className="grid grid-cols-1 items-start gap-5 min-[1101px]:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
            <OccupancyChart history={data.history} capacity={data.current.total_storage} />
            <ActivityFeed events={data.recent_activity.slice(0, 6)} onOpenPallet={setOpenPallet} />
          </div>
          <PalletInventory refreshToken={updatedAt} onOpenPallet={setOpenPallet} />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5" role="status" aria-label="Loading the dashboard">
          <div className="skeleton h-[200px] rounded-[10px]" />
          <div className="grid grid-cols-1 items-start gap-5 min-[1101px]:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
            <div className="skeleton h-[380px] rounded-[10px]" />
            <div className="skeleton h-[380px] rounded-[10px]" />
          </div>
        </div>
      )}

      <PalletDrawer palletId={openPallet} onClose={() => setOpenPallet(null)} />
    </>
  )
}
