import { Button } from 'antd'
import { ReloadOutlined, WarningOutlined } from '@ant-design/icons'

interface ErrorStateProps {
  title?: string
  error: Error
  onRetry: () => void
}

export function ErrorState({ title = 'This could not be loaded', error, onRetry }: ErrorStateProps) {
  return (
    <section
      className="mx-auto my-[clamp(32px,10vh,96px)] grid max-w-[440px] justify-items-center gap-2.5 px-6 py-8 text-center"
      role="alert"
    >
      <span className="grid size-[52px] place-items-center rounded-[14px] bg-occupied-tint text-[22px] text-occupied">
        <WarningOutlined />
      </span>
      <h2 className="mt-1.5 text-xl tracking-[-0.01em]">{title}</h2>
      <p className="mb-2.5 leading-[1.55] text-muted">{error.message}</p>
      <Button icon={<ReloadOutlined />} onClick={onRetry}>
        Try again
      </Button>
    </section>
  )
}
