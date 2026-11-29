import { Suspense, useMemo } from 'react'
import { AnimatePresence } from 'framer-motion'
import { Route, Routes } from 'react-router-dom'
import { RequireAuth } from './auth/RequireAuth'
import { RequireRole } from './auth/RequireRole'
import { useAuth } from './auth/useAuth'
import { AppShell } from './components/AppShell'
import { LoaderScreen } from './components/LoaderScreen'
import { createBootTasks } from './loader/bootTasks'
import { useBootProgress } from './loader/useBootProgress'
import { NotFoundPage } from './pages/NotFoundPage'
import { DashboardPage, LoginPage, MapPage, ShuttlePage, UsersPage } from './pages/lazyPages'

export default function App() {
  const { status } = useAuth()
  const bootTasks = useMemo(() => createBootTasks(), [])
  const { progress, ready, phase } = useBootProgress(bootTasks, status !== 'checking')

  return (
    <>
      {ready && (
        <Suspense fallback={<div className="route-fallback" role="status" aria-label="Loading page" />}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<RequireAuth />}>
              <Route element={<AppShell />}>
                <Route index element={<MapPage />} />
                <Route path="shuttle" element={<ShuttlePage />} />
                <Route element={<RequireRole roles={['admin', 'auditor']} />}>
                  <Route path="dashboard" element={<DashboardPage />} />
                </Route>
                <Route element={<RequireRole roles={['admin']} />}>
                  <Route path="users" element={<UsersPage />} />
                </Route>
              </Route>
            </Route>
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      )}

      <AnimatePresence>
        {!ready && <LoaderScreen key="loader" progress={progress} phase={phase} />}
      </AnimatePresence>
    </>
  )
}
