type BrandLogoProps = {
  tone?: 'dark' | 'light'
  className?: string
  priority?: boolean
  alt?: string
}

const logoSources = {
  dark: '/assets/brand/ridaos-logo-white.svg',
  light: '/assets/brand/ridaos-logo-black.svg',
} as const

export function BrandLogo({ tone = 'dark', className, priority = false, alt = 'Ridaos Print' }: BrandLogoProps) {
  return (
    <img
      alt={alt}
      className={className ? `brand-logo brand-logo--${tone} ${className}` : `brand-logo brand-logo--${tone}`}
      decoding="async"
      height={220}
      loading={priority ? 'eager' : 'lazy'}
      src={logoSources[tone]}
      width={1291}
    />
  )
}
