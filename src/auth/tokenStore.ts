const KEY = 'warehouse.token'

export const tokenStore = {
  get(): string | null {
    try {
      return localStorage.getItem(KEY)
    } catch {
      return null
    }
  },
  set(token: string) {
    try {
      localStorage.setItem(KEY, token)
    } catch {
      return
    }
  },
  clear() {
    try {
      localStorage.removeItem(KEY)
    } catch {
      return
    }
  },
}
