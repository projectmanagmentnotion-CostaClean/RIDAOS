import {
  MAX_ROUTE_SEO_DESCRIPTION_LENGTH,
  MAX_ROUTE_SEO_TITLE_LENGTH,
  type RouteSeoMeta,
} from '../../../content/routeSeoContent'

type CmsRouteSeoEditorProps = {
  value: Readonly<Record<string, RouteSeoMeta>>
  onChange: (value: Readonly<Record<string, RouteSeoMeta>>) => void
}

const routeLabels: Readonly<Record<string, string>> = {
  '#/servicios/wrapping': 'Wrapping',
  '#/servicios/ppf': 'Protección PPF',
  '#/servicios/rotulacion-comercial': 'Rotulación comercial',
  '#/servicios/neones': 'Rótulos luminosos',
  '#/servicios/lonas-carteleria': 'Lonas y cartelería',
  '#/servicios/escaparates': 'Escaparates',
}

export function CmsRouteSeoEditor({ value, onChange }: CmsRouteSeoEditorProps) {
  return (
    <div className="cms-group-grid cms-route-seo-editor">
      {Object.keys(routeLabels).map((route) => {
        const meta = value[route]
        if (!meta) return null

        return (
          <fieldset className="cms-group" key={route}>
            <legend>{routeLabels[route]}</legend>
            <label className="cms-field">
              <span>Título SEO · {routeLabels[route]}</span>
              <input
                className="form-input"
                maxLength={MAX_ROUTE_SEO_TITLE_LENGTH}
                onChange={(event) => onChange({ ...value, [route]: { ...meta, title: event.target.value } })}
                type="text"
                value={meta.title}
              />
            </label>
            <label className="cms-field">
              <span>Descripción SEO · {routeLabels[route]}</span>
              <textarea
                className="form-input form-textarea"
                maxLength={MAX_ROUTE_SEO_DESCRIPTION_LENGTH}
                onChange={(event) => onChange({ ...value, [route]: { ...meta, description: event.target.value } })}
                rows={3}
                value={meta.description}
              />
            </label>
          </fieldset>
        )
      })}
      <p className="form-hint">Las rutas, la indexación y los datos estructurados se mantienen definidos por el sitio.</p>
    </div>
  )
}
