import type { CSSProperties } from 'react'

type StorefrontFamilyVisualProps = {
  title: string
  eyebrow?: string
  image?: string
  visualDisclosure?: string
  accent: string
  tags?: string[]
  className?: string
  variant?: 'hero' | 'card' | 'feature'
}

export function StorefrontFamilyVisual({
  title,
  eyebrow,
  image,
  visualDisclosure,
  accent,
  tags = [],
  className,
  variant = 'card',
}: StorefrontFamilyVisualProps) {
  const style = {
    '--storefront-accent': accent,
    '--storefront-image': image ? `url("${image}")` : 'none',
  } as CSSProperties
  const accessibleDescription = [title, ...tags, visualDisclosure].filter(Boolean).join('. ')

  return (
    <div
      aria-label={accessibleDescription}
      className={className ? `storefront-family-visual ${className}` : 'storefront-family-visual'}
      role="img"
      data-variant={variant}
      style={style}
    >
      <div className="storefront-family-visual__backdrop" data-overlay-reveal />
      <div className="storefront-family-visual__beam" data-overlay-reveal />
      <div className="storefront-family-visual__grid" />
      <div className="storefront-family-visual__image" data-parallax data-parallax-strength={variant === 'hero' ? '7' : '4'} />
      <div className="storefront-family-visual__chrome">
        {eyebrow ? <span className="storefront-family-visual__eyebrow">{eyebrow}</span> : null}
        <strong className="storefront-family-visual__title">{title}</strong>
        {tags.length ? (
          <div className="storefront-family-visual__tags">
            {tags.slice(0, variant === 'hero' ? 3 : 2).map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        ) : null}
        {visualDisclosure ? <span className="storefront-family-visual__disclosure">{visualDisclosure}</span> : null}
      </div>
    </div>
  )
}

export default StorefrontFamilyVisual
