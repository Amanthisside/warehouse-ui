import { useId, useState } from 'react'
import clsx from 'clsx'
import { EyeInvisibleOutlined, EyeOutlined } from '@ant-design/icons'

interface Props {
  label: string
  type?: 'text' | 'password'
  value: string
  onChange: (value: string) => void
  error?: string | null
  autoComplete: string
  disabled?: boolean
  autoFocus?: boolean
}

export function LoginField({
  label,
  type = 'text',
  value,
  onChange,
  error,
  autoComplete,
  disabled,
  autoFocus,
}: Props) {
  const errorId = useId()
  const [revealed, setRevealed] = useState(false)
  const isPassword = type === 'password'
  const hasValue = value.length > 0

  return (
    <div className="grid gap-1.5">
      <label
        className={clsx(
          'flex h-11 cursor-text items-center justify-between gap-4 rounded-lg border bg-field px-4 text-base leading-none transition-[border-color,box-shadow] motion-reduce:transition-none',
          error
            ? 'border-occupied focus-within:shadow-[0_0_0_3px_color-mix(in_srgb,var(--occupied)_22%,transparent)]'
            : 'border-line-strong hover:border-muted focus-within:border-accent focus-within:shadow-[0_0_0_3px_var(--focus-ring)]',
          disabled && 'cursor-not-allowed opacity-60',
        )}
      >
        <input
          type={isPassword && revealed ? 'text' : type}
          value={value}
          aria-label={label}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          autoComplete={autoComplete}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          autoFocus={autoFocus}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          className="w-0 min-w-0 flex-1 border-0 bg-transparent text-ink outline-0 [font:inherit]"
        />
        {!hasValue && <span className="shrink-0 text-ink">{label}</span>}
        {hasValue && isPassword && (
          <button
            type="button"
            className="-mr-1.5 grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-base text-muted hover:bg-hover hover:text-ink"
            onClick={() => setRevealed((current) => !current)}
            aria-label={revealed ? 'Hide password' : 'Show password'}
            disabled={disabled}
          >
            {revealed ? <EyeInvisibleOutlined /> : <EyeOutlined />}
          </button>
        )}
      </label>
      {error && (
        <p id={errorId} className="text-[13px] leading-[1.4] text-occupied-ink" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
