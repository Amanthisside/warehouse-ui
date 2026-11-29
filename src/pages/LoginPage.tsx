import { useState, type FormEvent } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { LoadingOutlined } from '@ant-design/icons'
import { ApiError } from '../api/client'
import { useAuth } from '../auth/useAuth'
import { LoginField } from '../components/LoginField'
import { LoginShowcase } from '../components/LoginShowcase'
import { ThemeToggle } from '../components/ThemeToggle'
import { useMediaQuery } from '../hooks/useMediaQuery'

interface LocationState {
  from?: string
}

interface FieldErrors {
  username?: string
  password?: string
}

function describeError(error: unknown) {
  if (error instanceof ApiError) {
    if (error.status === 400 || error.status === 401) {
      return 'The username or password is incorrect. Check both and try again.'
    }
    return error.message
  }
  return 'Something unexpected went wrong. Please try again.'
}

function validate(username: string, password: string): FieldErrors {
  const errors: FieldErrors = {}
  if (!username.trim()) errors.username = 'Enter your username'
  if (!password) errors.password = 'Enter your password'
  return errors
}

export function LoginPage() {
  const { status, signIn } = useAuth()
  const location = useLocation()
  const isWide = useMediaQuery('(min-width: 1024px)')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (status === 'authenticated') {
    const destination = (location.state as LocationState | null)?.from ?? '/'
    return <Navigate to={destination} replace />
  }

  const updateUsername = (value: string) => {
    setUsername(value)
    setErrorMessage(null)
    if (fieldErrors.username) setFieldErrors((current) => ({ ...current, username: undefined }))
  }

  const updatePassword = (value: string) => {
    setPassword(value)
    setErrorMessage(null)
    if (fieldErrors.password) setFieldErrors((current) => ({ ...current, password: undefined }))
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const errors = validate(username, password)
    setFieldErrors(errors)
    if (errors.username || errors.password) return

    setSubmitting(true)
    setErrorMessage(null)
    try {
      await signIn(username.trim(), password)
    } catch (error) {
      setErrorMessage(describeError(error))
      setSubmitting(false)
    }
  }

  return (
    <div className="grid h-screen h-dvh grid-cols-1 gap-6 overflow-hidden bg-surface min-[1024px]:grid-cols-[0.94fr_1.06fr] min-[1024px]:p-3">
      {isWide && (
        <aside className="flex min-h-0 justify-center overflow-hidden rounded-md bg-panel px-[clamp(28px,3vw,40px)] py-[clamp(20px,5vh,64px)] shadow-[inset_0_0_0_1px_var(--panel-line)]">
          <LoginShowcase />
        </aside>
      )}

      <main className="relative flex min-h-0 items-center justify-center overflow-y-auto px-[clamp(24px,5vw,80px)] py-[clamp(16px,4vh,48px)]">
        <div className="absolute top-4 right-4">
          <ThemeToggle />
        </div>
        <motion.div
          className="m-auto w-full max-w-[500px] text-center"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: 'easeOut' }}
        >
          <h1 className="font-display text-[clamp(44px,5vw,60px)] leading-none font-bold">Sign in</h1>
          <p className="mt-3 mb-[clamp(20px,4vh,32px)] leading-normal text-muted">
            Use the account issued to you by your administrator.
          </p>

          <AnimatePresence initial={false}>
            {errorMessage && (
              <motion.div
                key="error"
                className="overflow-hidden"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
              >
                <p
                  className="mb-5 rounded-lg border border-[color-mix(in_srgb,var(--occupied)_40%,transparent)] bg-occupied-tint px-3.5 py-3 text-left text-sm leading-[1.45] text-occupied-ink"
                  role="alert"
                >
                  {errorMessage}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          <form className="grid gap-[clamp(14px,2.4vh,20px)] text-left" onSubmit={handleSubmit} noValidate aria-label="Sign in form">
            <LoginField
              label="Username"
              value={username}
              onChange={updateUsername}
              error={fieldErrors.username}
              autoComplete="username"
              disabled={submitting}
              autoFocus
            />
            <LoginField
              label="Password"
              type="password"
              value={password}
              onChange={updatePassword}
              error={fieldErrors.password}
              autoComplete="current-password"
              disabled={submitting}
            />

            <button
              type="submit"
              className="mt-4 flex h-12 w-full cursor-pointer items-center justify-center gap-2.5 rounded-[10px] border border-accent bg-accent text-lg font-medium text-on-accent transition-colors hover:enabled:bg-accent-deep disabled:cursor-progress disabled:opacity-75 motion-reduce:transition-none"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <LoadingOutlined spin /> Signing in
                </>
              ) : (
                'Sign in'
              )}
            </button>
          </form>

          <p className="mt-[clamp(16px,3vh,24px)] text-[13px] leading-normal text-muted">
            Forgot your password? Ask your administrator to reset it for you.
          </p>
        </motion.div>
      </main>
    </div>
  )
}
