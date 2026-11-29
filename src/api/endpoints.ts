import { API_BASE_URL } from '../config'

const url = (path: string) => `${API_BASE_URL}${path}`

export const ENDPOINTS = {
  auth: {
    login: url('/api/auth/login/'),
    me: url('/api/auth/me/'),
    logout: url('/api/auth/logout/'),
  },
  warehouse: {
    map: url('/api/warehouse/map/'),
    pallets: url('/api/warehouse/pallets/'),
    loadPallet: url('/api/warehouse/pallets/load/'),
    pallet: (id: number) => url(`/api/warehouse/pallets/${id}/`),
    unloadLocation: (label: string) => url(`/api/warehouse/locations/${encodeURIComponent(label)}/unload/`),
    activity: url('/api/warehouse/activity/'),
  },
  shuttle: url('/api/shuttle/'),
  dashboard: url('/api/dashboard/'),
  users: {
    list: url('/api/users/'),
    detail: (id: number) => url(`/api/users/${id}/`),
    resetPassword: (id: number) => url(`/api/users/${id}/reset-password/`),
  },
} as const
