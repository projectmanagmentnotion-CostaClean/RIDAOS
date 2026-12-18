import { createSortedRowModel, rowSortingFeature, sortFns, tableFeatures, useTable } from '@tanstack/react-table'
import type { ColumnDef } from '@tanstack/react-table'
import OrderStatusBadge from '../../../admin/components/OrderStatusBadge'
import type { OperationsOrderRecord } from '../types/operations'

const orderTableFeatures = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns,
})

const orderColumns: Array<ColumnDef<typeof orderTableFeatures, OperationsOrderRecord>> = [
  {
    accessorKey: 'id',
    header: 'Pedido',
    cell: (info) => <><strong>{info.getValue<string>()}</strong><small>{new Date(info.row.original.dueDate).toLocaleDateString('es-ES')}</small></>,
  },
  {
    accessorKey: 'customer',
    header: 'Cliente',
    cell: (info) => <><strong>{info.getValue<string>()}</strong><small>{info.row.original.email}</small></>,
  },
  {
    accessorKey: 'status',
    header: 'Flujo',
    cell: (info) => <><OrderStatusBadge status={info.row.original.status} /><small>{info.row.original.queueStage}</small></>,
  },
  { accessorKey: 'artworkStatus', header: 'Arte' },
  { accessorKey: 'shippingStatus', header: 'Salida' },
  {
    id: 'operator',
    accessorFn: (row) => row.operator.name,
    header: 'Operador',
    cell: (info) => <><strong>{info.getValue<string>()}</strong><small>{info.row.original.operator.role}</small></>,
  },
  {
    accessorKey: 'total',
    header: 'Total',
    cell: (info) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(info.getValue<number>()),
  },
  {
    id: 'actions',
    header: '',
    enableSorting: false,
    cell: (info) => <a className="action-button action-link-button" href={`#/admin/orders/${info.row.original.id}`}>Ver pedido</a>,
  },
]

type OperationsOrderTableProps = {
  orders: OperationsOrderRecord[]
}

function OperationsOrderTable({ orders }: OperationsOrderTableProps) {
  const table = useTable({
    features: orderTableFeatures,
    columns: orderColumns,
    data: orders,
  })

  return (
    <div className="admin-data-table-scroll" role="region" aria-label="Tabla de pedidos de demostración; desplázate horizontalmente para ver todas las columnas" tabIndex={0}>
      <table className="admin-data-table">
        <caption className="sr-only">Pedidos simulados. No son registros reales.</caption>
        <thead>
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                const direction = header.column.getIsSorted()
                return (
                  <th aria-sort={direction === 'asc' ? 'ascending' : direction === 'desc' ? 'descending' : 'none'} key={header.id} scope="col">
                    {header.isPlaceholder ? null : header.column.getCanSort() ? (
                      <button className="admin-table-sort" onClick={header.column.getToggleSortingHandler()} type="button">
                        <table.FlexRender header={header} />
                        <span aria-hidden="true">{direction === 'asc' ? ' ↑' : direction === 'desc' ? ' ↓' : ' ↕'}</span>
                      </button>
                    ) : <table.FlexRender header={header} />}
                  </th>
                )
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id}>
              {row.getAllCells().map((cell) => <td key={cell.id}><table.FlexRender cell={cell} /></td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default OperationsOrderTable
