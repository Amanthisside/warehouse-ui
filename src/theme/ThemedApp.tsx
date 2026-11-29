import { useMemo, type ReactNode } from 'react'
import { App as AntApp, ConfigProvider } from 'antd'
import { buildAntdTheme } from './antdTheme'
import { useThemeMode } from './useThemeMode'

export function ThemedApp({ children }: { children: ReactNode }) {
  const { mode } = useThemeMode()
  const config = useMemo(() => buildAntdTheme(mode), [mode])

  return (
    <ConfigProvider theme={config}>
      <AntApp>{children}</AntApp>
    </ConfigProvider>
  )
}
