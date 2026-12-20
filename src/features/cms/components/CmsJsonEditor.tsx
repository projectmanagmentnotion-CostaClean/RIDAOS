type CmsJsonEditorProps = {
  value: string
  onChange: (value: string) => void
  onApply: () => void
}

export function CmsJsonEditor({ value, onChange, onApply }: CmsJsonEditorProps) {
  return (
    <details className="cms-json-advanced">
      <summary>Edición avanzada · JSON local</summary>
      <article className="content-card cms-json-editor">
        <div className="cms-json-editor__head">
          <div>
            <p className="section-label">JSON local</p>
            <h3>Edición avanzada</h3>
            <p>Aplica el JSON solo cuando quieras sustituir el borrador del panel visual.</p>
          </div>
          <button className="action-button action-button-muted" onClick={onApply} type="button">
            Aplicar JSON
          </button>
        </div>
        <textarea aria-label="JSON del borrador local" className="form-input form-textarea cms-json-editor__textarea" onChange={(event) => onChange(event.target.value)} rows={18} value={value} />
      </article>
    </details>
  )
}
