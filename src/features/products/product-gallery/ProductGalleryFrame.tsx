import type { CSSProperties } from 'react'
import { getProductAssetPresentation, shouldLoadProductAsset } from '../../product-options/utils/productAssetPresentation.mjs'

type ProductGalleryFrameProps = {
  label: string
  title: string
  description: string
  assetFileName?: string
  assetPath?: string
  assetStatus?: 'available' | 'required' | 'mock' | 'pending'
}

export function ProductGalleryFrame({ label, title, description, assetFileName, assetPath, assetStatus }: ProductGalleryFrameProps) {
  const assetPresentation = getProductAssetPresentation(assetStatus ?? 'pending')
  const style = {
    '--product-gallery-image': shouldLoadProductAsset(assetStatus ?? 'pending') && assetPath ? `url("${assetPath}")` : 'none',
  } as CSSProperties

  return (
    <article className="content-card product-gallery-frame">
      <p className="section-label">{label}</p>
      <div aria-hidden="true" className="product-gallery-frame__visual" data-status={assetStatus} style={style}>
        <div className="product-gallery-frame__backdrop" data-overlay-reveal />
        <div className="product-gallery-frame__grid" data-overlay-reveal />
        <div className="product-gallery-frame__image" data-parallax data-parallax-strength="4" />
        {assetFileName || assetPath || assetStatus ? (
          <div className="product-gallery-frame__asset">
            <strong>{title}</strong>
            <span>{assetPresentation.title}</span>
          </div>
        ) : null}
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
    </article>
  )
}
