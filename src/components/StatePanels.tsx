import { Button } from 'antd'
import { ReloadOutlined, WarningOutlined } from '@ant-design/icons'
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
