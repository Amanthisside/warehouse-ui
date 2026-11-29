import { useEffect, useRef, useState } from 'react'
import clsx from 'clsx'
import gsap from 'gsap'
import { Segmented, Table } from 'antd'
import type { HistoryPoint } from '../../types'
import { formatDayMonth, formatWeekday } from '../../utils/format'

const WIDTH = 640
const HEIGHT = 260
const MARGIN = { top: 18, right: 8, bottom: 44, left: 30 }
const SEGMENT_GAP = 2
const RADIUS = 4

interface Props {
  history: HistoryPoint[]
  capacity: number
}

function roundedTopBar(x: number, y: number, width: number, height: number) {
  const r = Math.min(RADIUS, height / 2, width / 2)
  if (height <= 0) return ''
  return `M${x},${y + height}V${y + r}Q${x},${y} ${x + r},${y}H${x + width - r}Q${x + width},${y} ${x + width},${y + r}V${y + height}Z`
}

export function OccupancyChart({ history, capacity }: Props) {
  const [mode, setMode] = useState<'chart' | 'table'>('chart')
  const [hovered, setHovered] = useState<number | null>(null)
  const barsRef = useRef<SVGGElement>(null)
  const datesKey = history.map((point) => point.date).join()

  useEffect(() => {
    if (mode !== 'chart' || !barsRef.current) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const tween = gsap.from(barsRef.current.querySelectorAll('.js-bar-group'), {
      scaleY: 0,
      transformOrigin: '50% 100%',
      duration: 0.8,
      ease: 'power3.out',
      stagger: 0.06,
    })
    return () => {
      tween.revert()
    }
  }, [datesKey, mode])

  const innerWidth = WIDTH - MARGIN.left - MARGIN.right
  const innerHeight = HEIGHT - MARGIN.top - MARGIN.bottom
  const band = innerWidth / Math.max(history.length, 1)
  const barWidth = Math.min(48, band * 0.56)
  const scale = (value: number) => (value / Math.max(capacity, 1)) * innerHeight
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((fraction) => Math.round(capacity * fraction))
  const peak = Math.max(...history.map((point) => point.occupied))
  const lastIndex = history.length - 1
  const hoveredPoint = hovered === null ? null : history[hovered]

  return (
    <section
      className="rounded-[10px] border border-line bg-surface p-[clamp(16px,2.4vw,24px)]"
      aria-labelledby="occupancy-title"
    >
      <header className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h2 id="occupancy-title" className="mb-2 text-[17px] tracking-[-0.01em]">Occupancy, last 7 days</h2>
          <ul className="flex list-none gap-4 text-[13px] text-ink-soft">
            <li className="flex items-center gap-1.5">
              <span className="inline-block size-2.5 rounded-[3px] bg-occupied-data" aria-hidden="true" /> Occupied
            </li>
            <li className="flex items-center gap-1.5">
              <span className="inline-block size-2.5 rounded-[3px] bg-bar-free shadow-[inset_0_0_0_1.5px_var(--free-data)]" aria-hidden="true" /> Free
            </li>
          </ul>
        </div>
        <Segmented
          size="small"
          value={mode}
          onChange={(value) => setMode(value as 'chart' | 'table')}
          options={[
            { label: 'Chart', value: 'chart' },
            { label: 'Table', value: 'table' },
          ]}
          aria-label="Show as chart or table"
        />
      </header>

      {mode === 'chart' ? (
        <div className="relative">
          <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            className="block h-auto w-full overflow-visible"
            role="img"
            aria-label={`Occupied storage locations per day: ${history
              .map((point) => `${formatWeekday(point.date)} ${point.occupied}`)
              .join(', ')}`}
          >
            <g transform={`translate(${MARGIN.left},${MARGIN.top})`}>
              {ticks.map((tick) => (
                <g key={tick} transform={`translate(0,${innerHeight - scale(tick)})`}>
                  <line x2={innerWidth} className={tick === 0 ? 'stroke-line-strong stroke-1' : 'stroke-chart-grid stroke-1'} />
                  <text x={-8} dy="0.32em" className="fill-muted text-[11px] [text-anchor:end]">
                    {tick}
                  </text>
                </g>
              ))}

              <g ref={barsRef}>
                {history.map((point, index) => {
                  const x = index * band + (band - barWidth) / 2
                  const occupiedHeight = scale(point.occupied)
                  const freeHeight = Math.max(0, scale(point.free) - (point.occupied > 0 ? SEGMENT_GAP : 0))
                  const occupiedTop = innerHeight - occupiedHeight
                  const freeTop = occupiedTop - (point.occupied > 0 ? SEGMENT_GAP : 0) - freeHeight
                  const isToday = index === lastIndex
                  const showLabel = isToday || point.occupied === peak
                  const dimmed = hovered !== null && hovered !== index

                  return (
                    <g key={point.date} className={clsx('js-bar-group transition-opacity duration-[180ms] motion-reduce:transition-none', dimmed && 'opacity-40')}>
                      {point.free > 0 && (
                        <path className="fill-bar-free stroke-free-data stroke-[1.5]" d={roundedTopBar(x, freeTop, barWidth, freeHeight)} />
                      )}
                      {point.occupied > 0 &&
                        (point.free > 0 ? (
                          <rect className="fill-occupied-data" x={x} y={occupiedTop} width={barWidth} height={occupiedHeight} />
                        ) : (
                          <path className="fill-occupied-data" d={roundedTopBar(x, occupiedTop, barWidth, occupiedHeight)} />
                        ))}
                      {showLabel && point.occupied > 0 && occupiedHeight >= 20 && (
                        <text x={x + barWidth / 2} y={occupiedTop + 15} className="fill-on-occupied text-xs font-bold [text-anchor:middle]">
                          {point.occupied}
                        </text>
                      )}
                      <text x={x + barWidth / 2} y={innerHeight + 18} className={clsx('text-xs font-semibold [text-anchor:middle]', isToday ? 'fill-accent' : 'fill-ink-soft')}>
                        {isToday ? 'Today' : formatWeekday(point.date)}
                      </text>
                      <text x={x + barWidth / 2} y={innerHeight + 33} className="fill-muted text-[11px] [text-anchor:middle]">
                        {formatDayMonth(point.date)}
                      </text>
                    </g>
                  )
                })}
              </g>

              {history.map((point, index) => (
                <rect
                  key={point.date}
                  x={index * band}
                  y={0}
                  width={band}
                  height={innerHeight + MARGIN.bottom - 4}
                  className="fill-transparent"
                  onPointerEnter={() => setHovered(index)}
                  onPointerLeave={() => setHovered(null)}
                />
              ))}
            </g>
          </svg>

          {hoveredPoint && hovered !== null && (
            <div
              className="pointer-events-none absolute top-0 grid min-w-[150px] -translate-x-1/2 gap-1 rounded-lg bg-panel px-3 py-2.5 text-xs text-white shadow-[0_10px_24px_rgba(10,37,48,0.25)] [&>span]:flex [&>span]:items-center [&>span]:gap-1.5 [&_b]:ml-auto [&_b]:tabular-nums"
              style={{
                left: `${((MARGIN.left + hovered * band + band / 2) / WIDTH) * 100}%`,
              }}
              role="status"
            >
              <strong>
                {hovered === lastIndex ? 'Today, live' : `${formatWeekday(hoveredPoint.date)} ${formatDayMonth(hoveredPoint.date)}`}
              </strong>
              <span>
                <i className="inline-block size-2.5 rounded-[3px] bg-occupied-data" /> Occupied <b>{hoveredPoint.occupied}</b>
              </span>
              <span>
                <i className="inline-block size-2.5 rounded-[3px] bg-bar-free shadow-[inset_0_0_0_1.5px_var(--free-data)]" /> Free <b>{hoveredPoint.free}</b>
              </span>
              <span className="text-panel-soft">
                {Math.round((hoveredPoint.occupied / Math.max(capacity, 1)) * 100)}% in use
              </span>
            </div>
          )}
        </div>
      ) : (
        <Table<HistoryPoint>
          size="small"
          pagination={false}
          rowKey="date"
          dataSource={[...history].reverse()}
          columns={[
            {
              title: 'Day',
              dataIndex: 'date',
              render: (date: string, _row, index) =>
                index === 0 ? 'Today (live)' : `${formatWeekday(date)} ${formatDayMonth(date)}`,
            },
            { title: 'Occupied', dataIndex: 'occupied', align: 'right' },
            { title: 'Free', dataIndex: 'free', align: 'right' },
            {
              title: 'In use',
              key: 'use',
              align: 'right',
              render: (_value, row) => `${Math.round((row.occupied / Math.max(capacity, 1)) * 100)}%`,
            },
          ]}
        />
      )}

      <p className="mt-3.5 text-[13px] leading-[1.55] text-muted">
        Each bar shows how many of the {capacity} storage locations were occupied at the end of that day. Today
        shows the live count. Values are rebuilt from every pallet's load and unload times, so they always match
        the floor map.
      </p>
    </section>
  )
}
