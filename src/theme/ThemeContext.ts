import { createContext } from 'react'

export type ThemeMode = 'light' | 'dark'

export interface ThemeContextValue {
  mode: ThemeMode
  toggle: () => void
}

export const THEME_STORAGE_KEY = 'warehouse.theme'

export const ThemeContext = createContext<ThemeContextValue | null>(null)
