import { Link, useNavigate } from 'react-router-dom'
import { Button } from 'antd'
import { ArrowLeftOutlined } from '@ant-design/icons'
import { BrandMark } from '../components/BrandMark'
import './NotFoundPage.css'

export function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <div className="notfound">
      <div className="notfound-body">
        <BrandMark size={36} />
        <p className="notfound-code">404</p>
        <h1>This page does not exist</h1>
        <p className="notfound-text">
          The address may be mistyped, or the page may have been moved. Head back to the warehouse
          to continue.
        </p>
        <div className="notfound-actions">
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
