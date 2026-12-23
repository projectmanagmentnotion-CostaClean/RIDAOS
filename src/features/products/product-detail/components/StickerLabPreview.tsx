import { useEffect, useState } from 'react'
import type { ConfigState } from '../../../../lib/configuratorState'
import { resolveStickerPreviewModel } from './stickerPreviewModel.mjs'
import './stickerLabPreview.css'

type StickerLabPreviewProps = {
  config: ConfigState
  file: File | null
}

function isPreviewableImage(file: File | null): file is File {
  return Boolean(file && /^image\/(png|jpeg|webp|svg\+xml)$/i.test(file.type))
}

export function StickerLabPreview({ config, file }: StickerLabPreviewProps) {
  const model = resolveStickerPreviewModel(config)
  const [previewResource, setPreviewResource] = useState<{ file: File; url: string } | null>(null)
  const canPreview = isPreviewableImage(file)
  const previewUrl = canPreview && previewResource?.file === file ? previewResource.url : null

  useEffect(() => {
    if (!isPreviewableImage(file)) return

    const url = URL.createObjectURL(file)
    const frame = window.requestAnimationFrame(() => setPreviewResource({ file, url }))
    return () => {
      window.cancelAnimationFrame(frame)
      URL.revokeObjectURL(url)
    }
  }, [file])

  return (
    <section aria-labelledby="sticker-lab-title" className="sticker-lab-preview">
      <div className="sticker-lab-preview__heading">
        <div>
          <p className="section-label">Sticker Lab · vista local</p>
          <h3 id="sticker-lab-title">Tu pegatina, con la configuración elegida</h3>
        </div>
        <span className="sticker-lab-preview__status">Orientativa</span>
      </div>

      <div className="sticker-lab-preview__layout">
        <div className={`sticker-lab-preview__stage sticker-lab-preview__stage--${model.material}`}>
          <div className={`sticker-lab-art sticker-lab-art--${model.shape} sticker-lab-art--finish-${model.finish}${model.isKissCut ? ' sticker-lab-art--kiss-cut' : ''}`}>
            {previewUrl ? (
              <img alt={`Diseño local seleccionado: ${file?.name ?? "archivo"}`} src={previewUrl} />
            ) : (
              <div className="sticker-lab-art__placeholder" aria-hidden="true">
                <span>R</span>
                <small>{canPreview ? 'Diseño cargando' : 'Sube un diseño para verlo aquí'}</small>
              </div>
            )}
            <span className="sticker-lab-art__cutline" aria-hidden="true" />
          </div>
          {model.isKissCut ? <span className="sticker-lab-preview__kiss-label">Medio corte</span> : null}
        </div>

        <dl className="sticker-lab-preview__details">
          <div><dt>Forma</dt><dd>{model.shapeLabel}</dd></div>
          <div><dt>Tamaño</dt><dd>{model.sizeLabel}</dd></div>
          <div><dt>Material</dt><dd>{model.materialLabel}</dd></div>
          <div><dt>Acabado</dt><dd>{model.finishLabel}</dd></div>
          {file ? <div className="sticker-lab-preview__file"><dt>Archivo</dt><dd>{file.name}</dd></div> : null}
        </dl>
      </div>

      <p className="sticker-lab-preview__note" role="note">
        La previsualización se procesa solo en este dispositivo. Es una referencia visual: no reproduce con exactitud el troquel, el color impreso ni valida técnicamente el archivo.
      </p>
    </section>
  )
}
