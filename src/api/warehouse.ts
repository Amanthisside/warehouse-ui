import type {
  ActivityEvent,
  DashboardData,
  Page,
  Pallet,
  PalletDetail,
  PalletStatus,
  Shuttle,
  WarehouseMap,
  OccupancySummary,
} from '../types'
import { request } from './client'

export interface LoadPalletInput {
  pallet_number: string
  barcode: string
  product: string
  quantity: number
  location: string
}

export interface StockChangeResult {
  detail: string
  pallet: Pallet
  summary: OccupancySummary
}

export interface PalletQuery {
  status?: PalletStatus
  search?: string
  ordering?: string
  page?: number
  pageSize?: number
}

export function fetchMap(signal?: AbortSignal) {
  return request<WarehouseMap>('/api/warehouse/map/', { signal })
}

export function loadPallet(input: LoadPalletInput) {
  return request<StockChangeResult>('/api/warehouse/pallets/load/', { method: 'POST', body: input })
}

export function unloadLocation(label: string) {
  return request<StockChangeResult>(`/api/warehouse/locations/${encodeURIComponent(label)}/unload/`, {
    method: 'POST',
  })
}

export function fetchPallets(query: PalletQuery, signal?: AbortSignal) {
  const params = new URLSearchParams()
  if (query.status) params.set('status', query.status)
  if (query.search) params.set('search', query.search)
  if (query.ordering) params.set('ordering', query.ordering)
  if (query.page) params.set('page', String(query.page))
  if (query.pageSize) params.set('page_size', String(query.pageSize))
  return request<Page<Pallet>>(`/api/warehouse/pallets/?${params.toString()}`, { signal })
}

export function fetchPallet(id: number, signal?: AbortSignal) {
  return request<PalletDetail>(`/api/warehouse/pallets/${id}/`, { signal })
}

export function fetchActivity(page: number, signal?: AbortSignal) {
  return request<Page<ActivityEvent>>(`/api/warehouse/activity/?page=${page}`, { signal })
}

export function fetchDashboard(signal?: AbortSignal) {
  return request<DashboardData>('/api/dashboard/', { signal })
}

export function fetchShuttle(signal?: AbortSignal) {
  return request<Shuttle>('/api/shuttle/', { signal })
}
