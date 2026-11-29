import './MapLegend.css'

export function MapLegend() {
  return (
    <ul className="map-legend" aria-label="Legend">
      <li>
        <span className="legend-swatch is-free" aria-hidden="true" />
        Free storage
      </li>
      <li>
        <span className="legend-swatch is-occupied" aria-hidden="true" />
        Occupied storage
      </li>
      <li>
        <span className="legend-swatch is-transfer" aria-hidden="true" />
        A1 transfer point
      </li>
    </ul>
  )
}
