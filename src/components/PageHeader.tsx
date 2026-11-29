import type { ReactNode } from 'react'
import './PageHeader.css'

interface Props {
  title: string
  description?: ReactNode
  meta?: ReactNode
  actions?: ReactNode
}

export function PageHeader({ title, description, meta, actions }: Props) {
  return (
    <header className="page-header">
      <div className="page-heading">
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {(meta || actions) && (
        <div className="page-header-side">
          {meta}
          {actions}
        </div>
      )}
    </header>
  )
}
