import type { APIRequestContext, APIResponse, PlaywrightWorkerArgs } from '@playwright/test'
import { API_BASE_URL, credentialsFor, type RoleName } from './env.ts'

type RequestFactory = PlaywrightWorkerArgs['playwright']['request']

export interface PalletRecord {
  id: number
  pallet_number: string
  barcode: string
  product: string
  quantity: number
  location: string
  status: 'stored' | 'unloaded'
  loaded_by: string | null
}

export interface MapCell {
  label: string
  kind: 'transfer' | 'storage'
  pallet: PalletRecord | null
}

export interface WarehouseMap {
  cells: MapCell[]
  summary: { occupied: number; free: number; total_storage: number }
}

export interface LoadInput {
  pallet_number: string
  barcode: string
  product: string
  quantity: number
  location: string
}

export interface ManagedUser {
  id: number
  username: string
  role: RoleName
  is_active: boolean
}

export class ApiClient {
  readonly context: APIRequestContext
  readonly token: string | null

  private constructor(context: APIRequestContext, token: string | null) {
    this.context = context
    this.token = token
  }

  static async anonymous(factory: RequestFactory) {
    return new ApiClient(await factory.newContext({ baseURL: API_BASE_URL }), null)
  }

  static async signIn(factory: RequestFactory, username: string, password: string) {
    const anonymous = await ApiClient.anonymous(factory)
    const response = await anonymous.post('/api/auth/login/', { username, password })
    if (!response.ok()) {
      throw new Error(`Sign in as ${username} failed with ${response.status()}: ${await response.text()}`)
    }
    const { token } = (await response.json()) as { token: string }
    await anonymous.dispose()
    return new ApiClient(
      await factory.newContext({ baseURL: API_BASE_URL, extraHTTPHeaders: { Authorization: `Token ${token}` } }),
      token,
    )
  }

  static async asRole(factory: RequestFactory, role: RoleName) {
    const { username, password } = credentialsFor(role)
    return ApiClient.signIn(factory, username, password)
  }

  get(path: string): Promise<APIResponse> {
    return this.context.get(path)
  }

  post(path: string, data?: unknown): Promise<APIResponse> {
    return this.context.post(path, data === undefined ? undefined : { data })
  }

  patch(path: string, data: unknown): Promise<APIResponse> {
    return this.context.patch(path, { data })
  }

  delete(path: string): Promise<APIResponse> {
    return this.context.delete(path)
  }

  async map(): Promise<WarehouseMap> {
    const response = await this.get('/api/warehouse/map/')
    if (!response.ok()) throw new Error(`Reading the map failed with ${response.status()}`)
    return (await response.json()) as WarehouseMap
  }

  async freeLocations(): Promise<string[]> {
    const { cells } = await this.map()
    return cells.filter((cell) => cell.kind === 'storage' && !cell.pallet).map((cell) => cell.label)
  }

  async load(input: LoadInput): Promise<PalletRecord> {
    const response = await this.post('/api/warehouse/pallets/load/', input)
    if (response.status() !== 201) {
      throw new Error(`Loading ${input.pallet_number} failed with ${response.status()}: ${await response.text()}`)
    }
    return ((await response.json()) as { pallet: PalletRecord }).pallet
  }

  async unload(label: string): Promise<APIResponse> {
    return this.post(`/api/warehouse/locations/${label}/unload/`)
  }

  async listUsers(): Promise<ManagedUser[]> {
    const response = await this.get('/api/users/')
    if (!response.ok()) throw new Error(`Listing users failed with ${response.status()}`)
    return (await response.json()) as ManagedUser[]
  }

  async createUser(input: { username: string; password: string; role: RoleName }): Promise<ManagedUser> {
    const response = await this.post('/api/users/', input)
    if (response.status() !== 201) {
      throw new Error(`Creating ${input.username} failed with ${response.status()}: ${await response.text()}`)
    }
    return (await response.json()) as ManagedUser
  }

  async dispose() {
    await this.context.dispose()
  }
}
