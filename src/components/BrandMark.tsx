interface Props {
  size?: number
  tone?: 'dark' | 'light'
}

const TONES = {
  dark: { top: 'var(--brand-top)', left: 'var(--brand-left)', right: 'var(--brand-right)' },
  light: { top: '#7FC4A8', left: '#4F9DB1', right: '#357E92' },
}

export function BrandMark({ size = 28, tone = 'dark' }: Props) {
  const { top, left, right } = TONES[tone]

  return (
    <svg width={size} height={size} viewBox="0 0 32 32" role="img" aria-label="Warehouse Management">
      <polygon points="16,3 29,10 16,17 3,10" fill={top} />
      <polygon points="3,10 16,17 16,29 3,22" fill={left} />
      <polygon points="29,10 16,17 16,29 29,22" fill={right} />
    </svg>
  )
}
