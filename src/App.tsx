import { useMemo } from 'react'
import { AnimatePresence } from 'framer-motion'
import { Route, Routes } from 'react-router-dom'
import { RequireAuth } from './auth/RequireAuth'
import { useAuth } from './auth/useAuth'
import { AppShell } from './components/AppShell'
import { LoaderScreen } from './components/LoaderScreen'
import { createBootTasks } from './loader/bootTasks'
import { useBootProgress } from './loader/useBootProgress'
import { LoginPage } from './pages/LoginPage'
import { NotFoundPage } from './pages/NotFoundPage'

export default function App() {
  const { status } = useAuth()
  const bootTasks = useMemo(() => createBootTasks(), [])
  const { progress, ready, phase } = useBootProgress(bootTasks, status !== 'checking')

  return (
    <>
      {ready && (
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<RequireAuth />}>
            <Route element={<AppShell />}>
              <Route index element={null} />
            </Route>
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      )}

      <AnimatePresence>
        {!ready && <LoaderScreen key="loader" progress={progress} phase={phase} />}
      </AnimatePresence>
    </>
  )
}
