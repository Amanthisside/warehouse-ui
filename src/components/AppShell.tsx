import { useState, type ReactNode } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import {
  AppstoreOutlined,
  BarChartOutlined,
  LogoutOutlined,
  TeamOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons'
import { useAuth } from '../auth/useAuth'
import { navigationFor } from '../navigation'
import { ROLE_LABELS } from '../types'
import { initials } from '../utils/format'
import { BrandMark } from './BrandMark'
import { ThemeToggle } from './ThemeToggle'

const ICONS: Record<string, ReactNode> = {
  '/': <AppstoreOutlined />,
  '/dashboard': <BarChartOutlined />,
  '/shuttle': <ThunderboltOutlined />,
  '/users': <TeamOutlined />,
}

function Avatar({ name, small = false }: { name: string; small?: boolean }) {
  return (
    <span
      className={clsx(
        'grid shrink-0 place-items-center rounded-lg bg-panel-3 font-bold tracking-[0.04em] text-kraft-top',
        small ? 'size-[30px] text-xs' : 'size-9 text-[13px]',
      )}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  )
}

function SignOutButton({ busy, onClick }: { busy: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      className="grid size-[34px] cursor-pointer place-items-center rounded-lg text-base text-panel-soft transition-colors hover:bg-white/8 hover:text-white disabled:cursor-progress disabled:opacity-50 motion-reduce:transition-none"
      onClick={onClick}
      disabled={busy}
      aria-label="Sign out"
      title="Sign out"
    >
      <LogoutOutlined />
    </button>
  )
}

export function AppShell() {
  const { user, signOut } = useAuth()
  const location = useLocation()
  const [signingOut, setSigningOut] = useState(false)

  if (!user) return null
  const items = navigationFor(user.role)

  const handleSignOut = async () => {
    setSigningOut(true)
    await signOut()
  }

  const renderLinks = (variant: 'sidebar' | 'tabs') =>
    items.map((item) => (
      <NavLink
        key={item.path}
        to={item.path}
        end={item.path === '/'}
        className={({ isActive }) =>
          clsx(
            'relative flex items-center font-medium no-underline transition-colors motion-reduce:transition-none',
            variant === 'sidebar' &&
              'h-[42px] gap-3 rounded-lg px-3 hover:bg-white/6 hover:text-white',
            variant === 'tabs' && 'h-[54px] flex-1 flex-col justify-center gap-0.5 px-1 text-[11px]',
            isActive
              ? variant === 'sidebar'
                ? 'bg-white/10 text-white before:absolute before:inset-y-2.5 before:-left-4 before:w-[3px] before:rounded-r-[3px] before:bg-signal'
                : 'text-kraft-top'
              : 'text-panel-soft',
          )
        }
      >
        <span className="grid place-items-center text-[17px]" aria-hidden="true">
          {ICONS[item.path]}
        </span>
        <span>{item.label}</span>
      </NavLink>
    ))

  return (
    <div className="grid min-h-screen grid-cols-1 min-[960px]:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-screen flex-col gap-7 border-r border-panel-line bg-panel bg-[image:radial-gradient(ellipse_90%_40%_at_0%_0%,rgba(31,122,92,0.22),transparent_70%),radial-gradient(ellipse_90%_40%_at_100%_100%,rgba(201,122,10,0.12),transparent_70%)] px-4 pt-6 pb-[18px] text-white min-[960px]:flex">
        <div className="flex items-center gap-3 px-2">
          <BrandMark size={28} tone="light" />
          <div>
            <strong className="block text-[15px] leading-[1.15] tracking-[-0.01em]">Warehouse</strong>
            <span className="block text-xs leading-[1.15] text-panel-soft">Management</span>
          </div>
        </div>

        <nav className="grid gap-1" aria-label="Main">
          {renderLinks('sidebar')}
        </nav>

        <div className="mt-auto flex items-center gap-2.5 border-t border-panel-line px-2 pt-3">
          <Avatar name={user.username} />
          <div className="grid min-w-0 flex-1 leading-[1.3]">
            <strong className="truncate text-[13px]">{user.username}</strong>
            <span className="text-xs text-panel-soft">{ROLE_LABELS[user.role]}</span>
          </div>
          <ThemeToggle tone="panel" />
          <SignOutButton busy={signingOut} onClick={handleSignOut} />
        </div>
      </aside>

      <header className="sticky top-0 z-20 flex h-14 items-center justify-between bg-panel pr-3 pl-4 text-white min-[960px]:hidden">
        <div className="flex items-center gap-2.5">
          <BrandMark size={24} tone="light" />
          <strong>Warehouse</strong>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="text-xs text-panel-soft">{ROLE_LABELS[user.role]}</span>
          <Avatar name={user.username} small />
          <ThemeToggle tone="panel" />
          <SignOutButton busy={signingOut} onClick={handleSignOut} />
        </div>
      </header>

      <main className="min-w-0 p-[clamp(16px,2.6vw,32px)] max-[959px]:pb-[calc(84px+env(safe-area-inset-bottom))]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname}
            className="mx-auto max-w-[1320px]"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      <nav
        className="fixed inset-x-0 bottom-0 z-20 flex justify-around border-t border-panel-line bg-panel px-1.5 pt-1.5 pb-[calc(6px+env(safe-area-inset-bottom))] min-[960px]:hidden"
        aria-label="Main"
      >
        {renderLinks('tabs')}
      </nav>
    </div>
  )
}
