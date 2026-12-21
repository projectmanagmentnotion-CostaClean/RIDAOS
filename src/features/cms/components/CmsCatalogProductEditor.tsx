import { useMemo, useState } from 'react'
import {
  createPaginatedRowModel,
  rowPaginationFeature,
  tableFeatures,
  useTable,
  type ColumnDef,
} from '@tanstack/react-table'
import AdminSearchInput from '../../../admin/components/AdminSearchInput'
import { CmsFieldEditor } from './CmsFieldEditor'

type CatalogProductCopy = {
  id: string
  name: string
  description: string
  shortDescription: string
}

const productTableFeatures = tableFeatures({
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
})

type CmsCatalogProductEditorProps = {
  value: unknown
  onChange: (value: unknown) => void
}

export function CmsCatalogProductEditor({ value, onChange }: CmsCatalogProductEditorProps) {
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const products = useMemo(() => Array.isArray(value)
    ? value.filter((product): product is CatalogProductCopy =>
        Boolean(
          product &&
          typeof product === 'object' &&
          'id' in product && typeof product.id === 'string' &&
          'name' in product && typeof product.name === 'string' &&
          'description' in product && typeof product.description === 'string' &&
          'shortDescription' in product && typeof product.shortDescription === 'string',
        ),
      )
    : [], [value])
  const filteredProducts = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('es-ES')
    return query
      ? products.filter((product) => `${product.name} ${product.id}`.toLocaleLowerCase('es-ES').includes(query))
      : products
  }, [products, search])
  const selectedProduct = products.find((product) => product.id === selectedId) ?? null

  const columns = useMemo<Array<ColumnDef<typeof productTableFeatures, CatalogProductCopy>>>(() => [
    {
      accessorKey: 'name',
      header: 'Producto',
      cell: (info) => (
        <>
          <strong>{info.getValue<string>()}</strong>
          <small>{info.row.original.id}</small>
        </>
      ),
    },
    {
      accessorKey: 'shortDescription',
      header: 'Descripción corta',
      cell: (info) => info.getValue<string>(),
    },
    {
      id: 'actions',
      header: 'Edición',
      cell: (info) => (
        <button
          aria-label={`Editar ${info.row.original.name}`}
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
  const table = useTable({
    features: productTableFeatures,
    columns,
    data: filteredProducts,
    getRowId: (row) => row.id,
    initialState: { pagination: { pageIndex: 0, pageSize: 8 } },
  })
  const pageIndex = table.state.pagination.pageIndex
  const pageSize = table.state.pagination.pageSize
  const start = filteredProducts.length ? pageIndex * pageSize + 1 : 0
  const end = Math.min((pageIndex + 1) * pageSize, filteredProducts.length)

  return (
    <div className="cms-catalog-product-editor">
      <div className="admin-filter-bar">
        <AdminSearchInput label="Buscar producto por nombre o identificador" onChange={(next) => { setSearch(next); setSelectedId(null) }} value={search} />
        <p aria-live="polite">{filteredProducts.length} productos en borrador local</p>
      </div>
      <div className="admin-data-table-scroll" role="region" aria-label="Productos del catálogo" tabIndex={0}>
        <table className="admin-data-table">
          <caption className="sr-only">Productos del catálogo. La lista muestra copy editable guardado solo como borrador local.</caption>
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th key={header.id} scope="col">{header.isPlaceholder ? null : <table.FlexRender header={header} />}</th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id}>
                {row.getAllCells().map((cell) => <td key={cell.id}><table.FlexRender cell={cell} /></td>)}
              </tr>
            ))}
            {filteredProducts.length === 0 ? <tr><td colSpan={3}>No hay productos que coincidan con la búsqueda.</td></tr> : null}
          </tbody>
        </table>
      </div>
      <nav aria-label="Paginación de productos" className="cms-zone-pagination">
        <span aria-live="polite">{start}–{end} de {filteredProducts.length} productos</span>
        <div>
          <button className="action-button action-button-muted" disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()} type="button">Anterior</button>
          <span aria-current="page">Página {pageIndex + 1} de {table.getPageCount()}</span>
          <button className="action-button action-button-muted" disabled={!table.getCanNextPage()} onClick={() => table.nextPage()} type="button">Siguiente</button>
        </div>
      </nav>
      {selectedProduct ? (
        <section aria-labelledby="cms-selected-product-title" className="content-card cms-product-edit-panel">
          <div className="cms-document-form__head">
            <div>
              <p className="section-label">Panel contextual</p>
              <h4 id="cms-selected-product-title">{selectedProduct.name}</h4>
              <p>Solo se editan el nombre y los textos del producto. Las reglas comerciales permanecen en el catálogo.</p>
            </div>
          </div>
          <CmsFieldEditor
            label="Contenido editorial"
            onChange={(next) => {
              if (!next || typeof next !== 'object' || Array.isArray(next)) return
              onChange(products.map((product) => product.id === selectedProduct.id ? { ...product, ...next } : product))
            }}
            value={{ name: selectedProduct.name, description: selectedProduct.description, shortDescription: selectedProduct.shortDescription }}
          />
        </section>
      ) : <p className="admin-inline-note">Selecciona un producto para editar su contenido local.</p>}
    </div>
  )
}
