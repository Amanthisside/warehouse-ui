import clsx from 'clsx'

const SWATCH = 'size-4 rounded border-[1.5px]'

export function MapLegend() {
  return (
    <ul className="flex list-none flex-wrap gap-x-[18px] gap-y-2 text-[13px] text-ink-soft" aria-label="Legend">
      <li className="flex items-center gap-2">
        <span
          className={clsx(SWATCH, 'border-[color-mix(in_srgb,var(--free)_65%,transparent)] bg-free-tint')}
          aria-hidden="true"
        />
        Free storage
      </li>
      <li className="flex items-center gap-2">
        <span
          className={clsx(
            SWATCH,
            'border-[color-mix(in_srgb,var(--occupied)_65%,transparent)] bg-occupied-tint bg-[image:linear-gradient(var(--kraft-top),var(--kraft-top))] bg-[length:8px_8px] bg-center bg-no-repeat',
          )}
          aria-hidden="true"
        />
        Occupied storage
      </li>
      <li className="flex items-center gap-2">
        <span
          className={clsx(
            SWATCH,
            'border-signal bg-[image:repeating-linear-gradient(-45deg,var(--transfer-a)_0_3px,var(--transfer-b)_3px_6px)]',
          )}
          aria-hidden="true"
        />
        A1 transfer point
      </li>
    </ul>
  )
}
