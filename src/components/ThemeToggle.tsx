import { MoonOutlined, SunOutlined } from '@ant-design/icons'
import { useThemeMode } from '../theme/useThemeMode'
import './ThemeToggle.css'

export function ThemeToggle({ tone = 'surface' }: { tone?: 'surface' | 'panel' }) {
  const { mode, toggle } = useThemeMode()
  const next = mode === 'dark' ? 'light' : 'dark'

  return (
    <button
      type="button"
      className={`theme-toggle is-${tone}`}
      onClick={toggle}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      data-testid="theme-toggle"
    >
      {mode === 'dark' ? <SunOutlined /> : <MoonOutlined />}
    </button>
  )
}
