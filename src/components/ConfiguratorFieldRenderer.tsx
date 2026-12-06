import type { ChangeEvent } from 'react'
import type { ConfiguratorField } from '../types/product'

type ConfiguratorFieldRendererProps = {
  field: ConfiguratorField
  value: string
  error?: string
  onChange: (key: string, value: string) => void
  onFileChange?: (key: string, file: File | null) => void
}

function ConfiguratorFieldRenderer({
  field,
  value,
  error,
  onChange,
  onFileChange,
}: ConfiguratorFieldRendererProps) {
  const handleInputChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    onChange(field.key, event.target.value)
  }
  const errorId = `config-field-${field.key}-error`
  const errorProps = {
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? errorId : undefined,
    'aria-required': Boolean(field.required),
  }

  return (
    <label className="field-group" htmlFor={`config-field-${field.key}`}>
      <span className="field-label">{field.label}</span>
      {field.type === 'select' || field.type === 'variant' || field.type === 'size' ? (
        <select
          {...errorProps}
          className="form-input"
          id={`config-field-${field.key}`}
          onChange={handleInputChange}
          value={value}
        >
          {field.options.map((option) => (
            <option key={`${field.key}-${option.value}`} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : null}

      {field.type === 'quantity' || field.type === 'meters' || field.type === 'area' ? (
        <input
          {...errorProps}
          className="form-input"
          id={`config-field-${field.key}`}
          max={field.max}
          min={field.min}
          onChange={handleInputChange}
          step={field.step}
          type="number"
          value={value}
        />
      ) : null}

      {field.type === 'text' ? (
        <input
          {...errorProps}
          className="form-input"
          id={`config-field-${field.key}`}
          onChange={handleInputChange}
          type="text"
          value={value}
        />
      ) : null}

      {field.type === 'textarea' ? (
        <textarea
          {...errorProps}
          className="form-input form-textarea"
          id={`config-field-${field.key}`}
          onChange={handleInputChange}
          rows={field.rows ?? 4}
          value={value}
        />
      ) : null}

      {field.type === 'file' ? (
        <>
          <input
            {...errorProps}
            accept={field.accept}
            className="form-input form-input-file"
            id={`config-field-${field.key}`}
            onChange={(event) => onFileChange?.(field.key, event.target.files?.[0] ?? null)}
            type="file"
          />
          <span className="file-meta">{value || 'Sin archivo adjunto'}</span>
        </>
      ) : null}

      {field.hint ? <span className="file-meta">{field.hint}</span> : null}
      {field.helpText ? <span className="file-meta">{field.helpText}</span> : null}
      {error ? <span className="field-error" id={errorId} role="alert">{error}</span> : null}
    </label>
  )
}

export default ConfiguratorFieldRenderer
