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
import { ENDPOINTS } from './endpoints'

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
  return request<WarehouseMap>(ENDPOINTS.warehouse.map, { signal })
}

export function loadPallet(input: LoadPalletInput) {
  return request<StockChangeResult>(ENDPOINTS.warehouse.loadPallet, { method: 'POST', body: input })
}

export function unloadLocation(label: string) {
  return request<StockChangeResult>(ENDPOINTS.warehouse.unloadLocation(label), { method: 'POST' })
}

export function fetchPallets(query: PalletQuery, signal?: AbortSignal) {
  const params = new URLSearchParams()
  if (query.status) params.set('status', query.status)
  if (query.search) params.set('search', query.search)
  if (query.ordering) params.set('ordering', query.ordering)
  if (query.page) params.set('page', String(query.page))
  if (query.pageSize) params.set('page_size', String(query.pageSize))
  return request<Page<Pallet>>(`${ENDPOINTS.warehouse.pallets}?${params.toString()}`, { signal })
}

export function fetchPallet(id: number, signal?: AbortSignal) {
  return request<PalletDetail>(ENDPOINTS.warehouse.pallet(id), { signal })
}

export function fetchActivity(page: number, signal?: AbortSignal) {
  return request<Page<ActivityEvent>>(`${ENDPOINTS.warehouse.activity}?page=${page}`, { signal })
}

export function fetchDashboard(signal?: AbortSignal) {
  return request<DashboardData>(ENDPOINTS.dashboard, { signal })
}

export function fetchShuttle(signal?: AbortSignal) {
  return request<Shuttle>(ENDPOINTS.shuttle, { signal })
}
