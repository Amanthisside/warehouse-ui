import { API_BASE_URL } from '../config'
import { tokenStore } from '../auth/tokenStore'

export class ApiError extends Error {
  status: number
  fieldErrors: Record<string, string[]>

  constructor(status: number, message: string, fieldErrors: Record<string, string[]> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

type UnauthorizedListener = () => void

let unauthorizedListener: UnauthorizedListener | null = null

export function onUnauthorized(listener: UnauthorizedListener | null) {
  unauthorizedListener = listener
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'
  body?: unknown
  signal?: AbortSignal
  skipUnauthorizedHandler?: boolean
}

const FALLBACK_MESSAGES: Record<number, string> = {
  400: 'Some of the details are not valid. Please review and try again.',
  401: 'Your session has expired. Please sign in again.',
  403: 'You do not have permission to do that.',
  404: 'That item could not be found.',
  409: 'That action conflicts with the current state of the warehouse.',
  429: 'Too many attempts. Please wait a moment and try again.',
}

function parseErrorBody(data: unknown, status: number): ApiError {
  const fieldErrors: Record<string, string[]> = {}
  let message = FALLBACK_MESSAGES[status] ?? 'Something went wrong on the server. Please try again.'

  if (data && typeof data === 'object') {
    const record = data as Record<string, unknown>
    if (typeof record.detail === 'string') {
      message = record.detail
    }
    for (const [key, value] of Object.entries(record)) {
      if (key === 'detail') continue
      if (Array.isArray(value)) {
        fieldErrors[key] = value.map(String)
      } else if (typeof value === 'string') {
        fieldErrors[key] = [value]
      }
    }
    const nonField = fieldErrors.non_field_errors
    if (nonField?.length) {
      message = nonField[0]
    }
  }

  return new ApiError(status, message, fieldErrors)
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  const token = tokenStore.get()
  if (token) headers.Authorization = `Token ${token}`
  if (options.body !== undefined) headers['Content-Type'] = 'application/json'

  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: options.signal,
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new ApiError(
      0,
      'Cannot reach the server. Check your connection and try again. If the service was idle, it may need a moment to wake up.',
    )
  }

  if (response.status === 204) return undefined as T

  let data: unknown = null
  const text = await response.text()
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = null
    }
  }

  if (!response.ok) {
    if (response.status === 401 && token && !options.skipUnauthorizedHandler) {
      unauthorizedListener?.()
    }
    throw parseErrorBody(data, response.status)
  }

  return data as T
}
