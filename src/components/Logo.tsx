import { LOGO } from './logo-paths'

type Props = {
  variant?: 'wordmark' | 'full' | 'iso'
  className?: string
  /** Texto accesible. Si el logo va dentro de un enlace con su propio nombre, pasad '' para ocultarlo. */
  title?: string
}

const VIEWBOX = {
  wordmark: `-8 -35 ${LOGO.width + 16} 143`,
  full: `-8 -35 ${LOGO.width + 16} ${LOGO.descriptorBaseline + 43}`,
  iso: '-12 -12 126 124',
} as const

export function Logo({ variant = 'wordmark', className, title = 'Célere' }: Props) {
  const hidden = title === ''
  return (
    <svg
      className={['logo', `logo--${variant}`, className].filter(Boolean).join(' ')}
      viewBox={VIEWBOX[variant]}
      xmlns="http://www.w3.org/2000/svg"
      role={hidden ? undefined : 'img'}
      aria-hidden={hidden ? true : undefined}
      aria-label={hidden ? undefined : title}
      focusable="false"
    >
      <path d={LOGO.ring} fill="currentColor" />
      <path className="logo__dot" d={LOGO.dot} fill="currentColor" />
      {variant !== 'iso' && LOGO.letters.map((d) => <path key={d} d={d} fill="currentColor" />)}
      {variant === 'full' && <path d={LOGO.descriptor} fill="currentColor" />}
    </svg>
  )
}
