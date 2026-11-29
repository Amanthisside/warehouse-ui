import { useMemo, type ReactNode } from 'react'
import { StyleProvider } from '@ant-design/cssinjs'
import { App as AntApp, ConfigProvider } from 'antd'
import { buildAntdTheme } from './antdTheme'
import { useThemeMode } from './useThemeMode'

export function ThemedApp({ children }: { children: ReactNode }) {
  const { mode } = useThemeMode()
  const config = useMemo(() => buildAntdTheme(mode), [mode])

  return (
    <StyleProvider layer>
      <ConfigProvider theme={config}>
        <AntApp>{children}</AntApp>
      </ConfigProvider>
    </StyleProvider>
  )
}
