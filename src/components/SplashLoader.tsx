import { BrandMark } from './BrandMark'
import './SplashLoader.css'

export function SplashLoader() {
  return (
    <div className="splash" role="status" aria-live="polite" aria-label="Loading application">
      <BrandMark size={40} />
      <div className="splash-track" aria-hidden="true">
        <div className="splash-bar" />
      </div>
    </div>
  )
}
