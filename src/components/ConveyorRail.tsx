import { Fragment } from 'react'

const COLORS = [
  'var(--kraft-front, #C79C62)',
  'var(--accent, #4F9DB1)',
  'var(--kraft-front, #C79C62)',
  'var(--occupied, #B5472E)',
  'var(--kraft-front, #C79C62)',
  'var(--free-data, #11916A)',
  'var(--kraft-front, #C79C62)',
  'var(--signal, #C97A0A)',
]
const CRATES_PER_COPY = 18

function Crate({ color }: { color: string }) {
  const top = `color-mix(in srgb, ${color} 72%, white)`
  const right = `color-mix(in srgb, ${color} 68%, black)`
  return (
    <svg className="mb-5 block shrink-0 drop-shadow-[0_6px_8px_rgba(0,0,0,0.28)]" width="52" height="56" viewBox="0 0 48 52">
      <polygon points="2,14 24,26 24,50 2,38" style={{ fill: color }} />
      <polygon points="46,14 24,26 24,50 46,38" style={{ fill: right }} />
      <polygon points="24,2 46,14 24,26 2,14" style={{ fill: top }} />
      <polyline points="13,8 35,20" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2.5" strokeLinecap="round" />
      <polyline points="24,26 24,50" fill="none" stroke="rgba(0,0,0,0.18)" strokeWidth="1" />
    </svg>
  )
}

/** Decorative column of isometric crates moving at a steady pace, centred in the gap beside the photos. */
export function ConveyorRail({ side, direction }: { side: 'left' | 'right'; direction: 'up' | 'down' }) {
  return (
    <div
      className={`pointer-events-none absolute top-0 bottom-0 hidden w-[calc((100%-500px)/2)] justify-center overflow-hidden min-[1280px]:flex ${side === 'left' ? 'left-0' : 'right-0'}`}
      style={{ maskImage: 'linear-gradient(to bottom, transparent, #000 12%, #000 88%, transparent)' }}
      aria-hidden="true"
    >
      <div className="rail-track flex flex-col items-center" data-dir={direction}>
        {[0, 1].map((copy) => (
          <Fragment key={copy}>
            {Array.from({ length: CRATES_PER_COPY }, (_, index) => (
              <Crate key={`${copy}-${index}`} color={COLORS[(index * 3) % COLORS.length]} />
            ))}
          </Fragment>
        ))}
      </div>
    </div>
  )
}
