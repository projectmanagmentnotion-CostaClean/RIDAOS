import { useMemo, useState } from 'react'
import {
  tableFeatures,
  useTable,
  type ColumnDef,
} from '@tanstack/react-table'
import AdminSearchInput from '../../../admin/components/AdminSearchInput'
import { CmsFieldEditor } from './CmsFieldEditor'

type ServiceEditorialCopy = {
  eyebrow: string
  title: string
  description: string
  visualTitle: string
  visualNote: string
  cta: string
  detailTitle: string
  detailCopy: string
  nextSteps: string[]
  decisionLabel: string
  decisions: Array<{ label: string; detail: string }>
}

type ServiceEditorialRow = ServiceEditorialCopy & { id: string }

type CmsServiceEditorialEditorProps = {
  value: unknown
  onChange: (value: unknown) => void
}

const serviceTableFeatures = tableFeatures({})

export function CmsServiceEditorialEditor({ value, onChange }: CmsServiceEditorialEditorProps) {
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const editorials = useMemo(() => value && typeof value === 'object' && !Array.isArray(value)
    ? Object.fromEntries(Object.entries(value).filter((entry): entry is [string, ServiceEditorialCopy] => {
        const record = entry[1]
        return Boolean(
          record && typeof record === 'object' && !Array.isArray(record) &&
          'title' in record && typeof record.title === 'string' &&
          'description' in record && typeof record.description === 'string' &&
          'cta' in record && typeof record.cta === 'string',
        )
      }))
    : {}, [value])
  const rows = useMemo<ServiceEditorialRow[]>(() => Object.entries(editorials).map(([id, record]) => ({ id, ...record })), [editorials])
  const filteredRows = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('es-ES')
    return query ? rows.filter((row) => `${row.id} ${row.title}`.toLocaleLowerCase('es-ES').includes(query)) : rows
  }, [rows, search])
  const selectedEditorial = selectedId ? editorials[selectedId] ?? null : null

  const columns = useMemo<Array<ColumnDef<typeof serviceTableFeatures, ServiceEditorialRow>>>(() => [
    {
      accessorKey: 'title',
      header: 'Servicio',
      cell: (info) => (
        <>
          <strong>{info.getValue<string>()}</strong>
          <small>{info.row.original.id}</small>
        </>
      ),
    },
    {
      accessorKey: 'description',
      header: 'Descripción',
      cell: (info) => info.getValue<string>(),
    },
    {
      accessorKey: 'cta',
      header: 'Acceso',
      cell: (info) => info.getValue<string>(),
    },
    {
      id: 'actions',
      header: 'Edición',
      cell: (info) => (
        <button
          aria-label={`Editar ${info.row.original.id}`}
          aria-pressed={selectedId === info.row.original.id}
          className="action-button action-button-muted"
          onClick={() => setSelectedId(info.row.original.id)}
          type="button"
        >
          {selectedId === info.row.original.id ? 'Seleccionado' : 'Editar'}
        </button>
      ),
    },
  ], [selectedId])
  const table = useTable({ features: serviceTableFeatures, columns, data: filteredRows, getRowId: (row) => row.id })

  return (
    <div className="cms-service-editorials">
      <div className="admin-filter-bar">
        <AdminSearchInput label="Buscar servicio por nombre" onChange={(next) => { setSearch(next); setSelectedId(null) }} value={search} />
        <p aria-live="polite">{filteredRows.length} servicios editoriales en borrador local</p>
      </div>
      <div aria-label="Servicios editoriales" className="admin-data-table-scroll cms-service-editorials-scroll" role="region" tabIndex={0}>
        <table className="admin-data-table">
          <caption className="sr-only">Páginas de servicio. Los cambios se guardan como borrador local y no alteran rutas ni comportamiento.</caption>
          <thead>
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                {group.headers.map((header) => (
                  <th key={header.id} scope="col">{header.isPlaceholder ? null : <table.FlexRender header={header} />}</th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id}>{row.getAllCells().map((cell) => <td key={cell.id}><table.FlexRender cell={cell} /></td>)}</tr>
            ))}
            {filteredRows.length === 0 ? <tr><td colSpan={4}>No hay servicios que coincidan con la búsqueda.</td></tr> : null}
          </tbody>
        </table>
      </div>
      {selectedEditorial && selectedId ? (
        <section aria-labelledby="cms-selected-service-title" className="content-card cms-product-edit-panel">
          <div className="cms-document-form__head">
            <div>
              <p className="section-label">Panel contextual</p>
              <h4 id="cms-selected-service-title">{selectedEditorial.title}</h4>
              <p>Se editan textos de la página. Rutas, selección del configurador y destinos de presupuesto permanecen protegidos.</p>
            </div>
          </div>
          <CmsFieldEditor
            label="Contenido editorial"
            onChange={(next) => {
              if (!next || typeof next !== 'object' || Array.isArray(next)) return
              onChange(Object.fromEntries(Object.entries(editorials).map(([id, record]) => [id, id === selectedId ? { ...record, ...next } : record])))
            }}
            value={selectedEditorial}
          />
        </section>
      ) : <p className="admin-inline-note">Selecciona un servicio para editar sus textos.</p>}
    </div>
  )
}
