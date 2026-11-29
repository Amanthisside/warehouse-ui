import { CheckCircleFilled, WarningFilled } from '@ant-design/icons'
import { useNow } from '../hooks/useNow'
import { formatRelative } from '../utils/format'
import './LiveStatus.css'

interface Props {
  updatedAt: number | null
  error: Error | null
}

export function LiveStatus({ updatedAt, error }: Props) {
  const now = useNow(1000)

  if (error && updatedAt) {
    return (
      <span className="live-status is-error" role="status">
        <WarningFilled /> Connection lost, retrying. Last update {formatRelative(updatedAt, now)}
      </span>
    )
  }

  return (
    <span className="live-status" role="status" aria-live="off">
      <CheckCircleFilled /> Live, updated {updatedAt ? formatRelative(updatedAt, now) : 'now'}
    </span>
  )
}
