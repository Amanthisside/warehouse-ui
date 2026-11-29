import { CheckCircleFilled, WarningFilled } from '@ant-design/icons'
import { useNow } from '../hooks/useNow'
import { formatRelative } from '../utils/format'

interface Props {
  updatedAt: number | null
  error: Error | null
}

export function LiveStatus({ updatedAt, error }: Props) {
  const now = useNow(1000)

  if (error && updatedAt) {
    return (
      <span className="inline-flex items-center gap-[7px] text-[13px] text-occupied-ink" role="status">
        <span className="inline-flex text-occupied">
          <WarningFilled />
        </span>
        Connection lost, retrying. Last update {formatRelative(updatedAt, now)}
      </span>
    )
  }

  return (
    <span className="inline-flex items-center gap-[7px] text-[13px] text-muted" role="status" aria-live="off">
      <span className="inline-flex text-free">
        <CheckCircleFilled />
      </span>
      Live, updated {updatedAt ? formatRelative(updatedAt, now) : 'now'}
    </span>
  )
}
