import type { ReactNode } from 'react'

interface Props {
  title: string
  description?: ReactNode
  meta?: ReactNode
  actions?: ReactNode
}

export function PageHeader({ title, description, meta, actions }: Props) {
  return (
    <header className="mb-[clamp(18px,2.4vw,28px)] flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div>
        <h1 className="font-display text-[clamp(36px,4vw,48px)] leading-none font-bold text-ink">{title}</h1>
        {description && <p className="mt-2 max-w-[560px] leading-normal text-muted">{description}</p>}
      </div>
      {(meta || actions) && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          {meta}
          {actions}
        </div>
      )}
    </header>
  )
}
