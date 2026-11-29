import { useId, useState } from 'react'
import { EyeInvisibleOutlined, EyeOutlined } from '@ant-design/icons'
import './LoginField.css'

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
    <div className="field-wrap">
      <label className={`field ${error ? 'has-error' : ''} ${disabled ? 'is-disabled' : ''}`}>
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
        />
        {!hasValue && <span className="field-label">{label}</span>}
        {hasValue && isPassword && (
          <button
            type="button"
            className="field-toggle"
            onClick={() => setRevealed((current) => !current)}
            aria-label={revealed ? 'Hide password' : 'Show password'}
            disabled={disabled}
          >
            {revealed ? <EyeInvisibleOutlined /> : <EyeOutlined />}
          </button>
        )}
      </label>
      {error && (
        <p id={errorId} className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
