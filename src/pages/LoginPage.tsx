import { useState, type FormEvent } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { LoadingOutlined } from '@ant-design/icons'
import { ApiError } from '../api/client'
import { useAuth } from '../auth/useAuth'
import { BrandMark } from '../components/BrandMark'
import { LoginField } from '../components/LoginField'
import { LoginShowcase } from '../components/LoginShowcase'
import { useMediaQuery } from '../hooks/useMediaQuery'
import './LoginPage.css'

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
    <div className="login">
      {isWide && (
        <aside className="login-aside">
          <LoginShowcase />
        </aside>
      )}

      <main className="login-main">
        <motion.div
          className="login-panel"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: 'easeOut' }}
        >
          {!isWide && (
            <div className="login-mobile-brand">
              <BrandMark size={28} />
              <span>Warehouse Management</span>
            </div>
          )}

          <h1>Sign in</h1>
          <p className="login-subtitle">Use the account issued to you by your administrator.</p>

          <AnimatePresence initial={false}>
            {errorMessage && (
              <motion.div
                key="error"
                className="login-alert-wrap"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
              >
                <p className="login-alert" role="alert">
                  {errorMessage}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          <form className="login-form" onSubmit={handleSubmit} noValidate aria-label="Sign in form">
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

            <button type="submit" className="login-submit" disabled={submitting}>
              {submitting ? (
                <>
                  <LoadingOutlined spin /> Signing in
                </>
              ) : (
                'Sign in'
              )}
            </button>
          </form>

          <p className="login-help">Forgot your password? Ask your administrator to reset it for you.</p>
        </motion.div>
      </main>
    </div>
  )
}
