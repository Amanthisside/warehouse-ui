import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Button } from 'antd'
import { LockOutlined, ReloadOutlined, WarningOutlined } from '@ant-design/icons'
import './StatePanels.css'

interface ErrorStateProps {
  title?: string
  error: Error
  onRetry: () => void
}

export function ErrorState({ title = 'This could not be loaded', error, onRetry }: ErrorStateProps) {
  return (
    <section className="state-panel" role="alert">
      <span className="state-icon is-error">
        <WarningOutlined />
      </span>
      <h2>{title}</h2>
      <p>{error.message}</p>
      <Button icon={<ReloadOutlined />} onClick={onRetry}>
        Try again
      </Button>
    </section>
  )
}

export function AccessDenied({ children }: { children: ReactNode }) {
  return (
    <section className="state-panel">
      <span className="state-icon">
        <LockOutlined />
      </span>
      <h2>This page is not part of your role</h2>
      <p>{children}</p>
      <Link to="/">
        <Button type="primary">Go to the floor map</Button>
      </Link>
    </section>
  )
}
