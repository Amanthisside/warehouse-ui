import clsx from 'clsx'
import { MoonOutlined, SunOutlined } from '@ant-design/icons'
import { useThemeMode } from '../theme/useThemeMode'

export function ThemeToggle({ tone = 'surface' }: { tone?: 'surface' | 'panel' }) {
  const { mode, toggle } = useThemeMode()
  const next = mode === 'dark' ? 'light' : 'dark'

  return (
    <button
      type="button"
      className={clsx(
        'grid cursor-pointer place-items-center rounded-lg text-base transition-colors motion-reduce:transition-none',
        tone === 'panel'
          ? 'size-[34px] text-panel-soft hover:bg-white/8 hover:text-white'
          : 'size-10 border border-line-strong text-ink-soft hover:bg-hover hover:text-ink',
      )}
      onClick={toggle}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      data-testid="theme-toggle"
    >
      {mode === 'dark' ? <SunOutlined /> : <MoonOutlined />}
    </button>
  )
}
