export type Role = 'admin' | 'auditor' | 'technician'

export interface User {
  id: number
  username: string
  role: Role
}

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Administrator',
  auditor: 'Auditor',
  technician: 'Technician',
}

export type PalletStatus = 'stored' | 'unloaded'

export interface Pallet {
  id: number
  pallet_number: string
  barcode: string
  product: string
  quantity: number
  location: string
  status: PalletStatus
  loaded_at: string
  loaded_by: string | null
  unloaded_at: string | null
  unloaded_by: string | null
}

export type MovementAction = 'load' | 'unload'

export interface PalletEvent {
  action: MovementAction
  location: string
  performed_by: string | null
  occurred_at: string
}

export interface PalletDetail extends Pallet {
  history: PalletEvent[]
}

export interface MapCell {
  label: string
  column: string
  row: number
  kind: 'transfer' | 'storage'
  pallet: Pallet | null
}

export interface OccupancySummary {
  occupied: number
  free: number
  total_storage: number
}

export interface WarehouseMap {
  cells: MapCell[]
  summary: OccupancySummary
  server_time: string
}

export interface ActivityEvent {
  id: string
  action: MovementAction
  pallet_id: number
  pallet_number: string
  product: string
  quantity: number
  location: string
  performed_by: string | null
  occurred_at: string
}

export interface HistoryPoint {
  date: string
  occupied: number
  free: number
}

export interface DashboardData {
  current: OccupancySummary & {
    utilisation_percent: number
    total_units: number
    distinct_products: number
    loaded_today: number
    unloaded_today: number
    oldest_pallet: { pallet_number: string; location: string; loaded_at: string } | null
  }
  history: HistoryPoint[]
  recent_activity: ActivityEvent[]
}

export type ShuttleStatus = 'idle' | 'moving' | 'charging' | 'maintenance'

export interface Shuttle {
  identifier: string
  status: ShuttleStatus
  battery_percent: number
  updated_at: string
}

export interface ManagedUser {
  id: number
  username: string
  role: Role
  is_active: boolean
  last_login: string | null
  date_joined: string
}

export interface Page<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}
