import { Link, useNavigate } from 'react-router-dom'
import { Button } from 'antd'
import { ArrowLeftOutlined } from '@ant-design/icons'
import { BrandMark } from '../components/BrandMark'

export function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <div className="grid min-h-screen place-items-center p-6">
      <div className="grid max-w-[440px] justify-items-start gap-3">
        <BrandMark size={36} />
        <p className="mt-3 text-[13px] font-bold tracking-[0.12em] text-accent">404</p>
        <h1 className="font-display text-[44px] leading-[1.05] font-bold">This page does not exist</h1>
        <p className="leading-[1.6] text-muted">
          The address may be mistyped, or the page may have been moved. Head back to the warehouse to continue.
        </p>
        <div className="mt-2 flex flex-wrap gap-2.5">
          <Link to="/">
            <Button type="primary">Go to warehouse</Button>
          </Link>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)}>
            Go back
          </Button>
        </div>
      </div>
    </div>
  )
}
