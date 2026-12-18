import AdminSection from '../components/AdminSection'
import EmptyAdminState from '../components/EmptyAdminState'
import OrderStatusBadge from '../components/OrderStatusBadge'
import AdminShell from '../layouts/AdminShell'
import OperationsActivityFeed from '../../features/operations/dashboard/OperationsActivityFeed'
import OperationsKpiGrid from '../../features/operations/dashboard/OperationsKpiGrid'
import CapacityDashboardWidgets from '../../features/operations/capacity/CapacityDashboardWidgets'
import { useOperationsCapacity } from '../../features/operations/hooks/useOperationsCapacity'
import DispatchDashboardWidgets from '../../features/operations/dispatch/DispatchDashboardWidgets'
import { useOperationsDispatch } from '../../features/operations/hooks/useOperationsDispatch'
import { useOperationsDashboard } from '../../features/operations/hooks/useOperationsDashboard'
import ClientServiceDashboardWidgets from '../../features/operations/client-service/components/ClientServiceDashboardWidgets'
import { useOperationsClientService } from '../../features/operations/client-service/hooks/useOperationsClientService'
import { ReportPreviewPanel, buildAdminKpiReport } from '../../features/reporting'
import { Tab, TabList, TabPanel, TabPanels, Tabs } from 'react-aria-components'

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
  }).format(value)

/**
 * Editable Zones:
 * - ADMIN_DASHBOARD
 * - ADMIN_OPERATIONS_DASHBOARD
 * - ADMIN_CAPACITY_DASHBOARD
 * - ADMIN_OPERATOR_WORKLOAD
 * - ADMIN_DISPATCH_DASHBOARD
 * - ADMIN_CLIENT_SERVICE
 * - ADMIN_SLA_MONITOR
 * Content: src/content/adminMockContent.ts
 * Operations: src/features/operations/mock/operationsMockData.ts
 * Visual component: src/admin/pages/DashboardPage.tsx
 */
function DashboardPage() {
  const dashboard = useOperationsDashboard()
  const { capacity } = useOperationsCapacity()
  const { dashboard: dispatch } = useOperationsDispatch()
  const { dashboard: clientService } = useOperationsClientService()
  const kpiReport =
    dashboard && capacity && dispatch && clientService
      ? buildAdminKpiReport({ dashboard, capacity, dispatch, clientService })
      : null

  return (
    <AdminShell
      description="Centro operativo para pedidos activos, revision de arte, cola de produccion y salida."
      title="Operations dashboard"
    >
      <OperationsKpiGrid
        items={
          dashboard?.kpis ?? [
            { key: 'loading-orders', label: 'Pedidos activos', value: '...', note: 'Cargando estado operativo.' },
            { key: 'loading-urgent', label: 'Urgentes', value: '...', note: 'Cargando prioridad.' },
            { key: 'loading-art', label: 'Revision de arte', value: '...', note: 'Cargando validaciones.' },
            { key: 'loading-dispatch', label: 'Listos para salida', value: '...', note: 'Cargando expediciones.' },
          ]
        }
      />

      <Tabs className="admin-view-tabs" defaultSelectedKey="overview">
        <TabList aria-label="Vistas del panel de operaciones" className="admin-view-tab-list">
          <Tab className="admin-view-tab" id="overview">Resumen</Tab>
          <Tab className="admin-view-tab" id="workflows">Flujos de trabajo</Tab>
          <Tab className="admin-view-tab" id="service">Atención y actividad</Tab>
        </TabList>
        <TabPanels className="admin-view-panels">
          <TabPanel className="admin-view-panel" id="overview">
            <div className="admin-overview-strip">
              <article className="content-card admin-overview-card">
                <p className="section-label">Estado operativo</p>
                <h3>Revisión, producción y salida en flujos separados.</h3>
                <p>La cola distingue bloqueos de arte, trabajo en máquina y pedidos listos para expedir.</p>
              </article>
              <article className="content-card admin-overview-card">
                <p className="section-label">Entorno de demostración</p>
                <h3>Los datos de esta vista son ejemplos locales.</h3>
                <p>No se leen ni modifican pedidos reales.</p>
              </article>
            </div>
            <div className="admin-two-column">
              <AdminSection
                actions={<div className="catalog-card-actions"><a className="action-button action-link-button" href="#/admin/orders">Abrir pedidos</a></div>}
                description="Pedidos de muestra con estado interno y próxima acción."
                title="Urgentes y bloqueos"
              >
                <div className="admin-list-card">
                  {!dashboard || dashboard.urgentOrders.length === 0 ? (
                    <EmptyAdminState description="Cuando existan urgentes o pedidos bloqueados aparecerán aquí." title="Sin urgentes activos" />
                  ) : dashboard.urgentOrders.map((order) => (
                    <a className="admin-list-row" href={`#/admin/orders/${order.id}`} key={order.id}>
                      <div><strong>{order.id}</strong><p>{order.customer}</p><small>{order.operator.name} · vence {new Date(order.dueDate).toLocaleDateString('es-ES')}</small></div>
                      <div className="admin-list-row-meta"><span>{formatCurrency(order.total)}</span><OrderStatusBadge status={order.status} /></div>
                      <p className="admin-inline-note">{order.tags.join(' · ')}</p>
                    </a>
                  ))}
                </div>
              </AdminSection>
              <AdminSection description="Atajos internos para las áreas de muestra." title="Acciones rápidas">
                <div className="admin-quick-actions">
                  {dashboard?.quickActions.map((action) => <a className="content-card admin-quick-action" href={action.href} key={action.href}><strong>{action.label}</strong></a>)}
                </div>
              </AdminSection>
            </div>
          </TabPanel>
          <TabPanel className="admin-view-panel" id="workflows">
            {capacity ? <AdminSection description="Capacidad diaria y carga por operador. Valores de muestra." title="Capacidad y carga operativa"><CapacityDashboardWidgets data={capacity} /></AdminSection> : null}
            {dispatch ? <AdminSection description="Preparación de salida, recogidas y entregas. Valores de muestra." title="Despacho y entrega"><DispatchDashboardWidgets data={dispatch} /></AdminSection> : null}
            <AdminSection description="Revisión de archivo pendiente o reuploads de muestra." title="Revisión de arte">
              <div className="admin-list-card">
                {dashboard?.artworkQueue.map((upload) => (
                  <a className="admin-list-row" href="#/admin/uploads" key={upload.id}>
                    <div><strong>{upload.fileName}</strong><p>{upload.customer}</p><small>{upload.operator.name} · {upload.product}</small></div>
                    <div className="admin-list-row-meta"><span>{upload.formatLabel}</span><span className={`priority-pill priority-${upload.validationState === 'blocked' ? 'urgent' : upload.validationState === 'warning' ? 'high' : 'low'}`}>{upload.validationState === 'blocked' ? 'Bloqueado' : upload.validationState === 'warning' ? 'Pendiente' : 'Listo'}</span></div>
                  </a>
                ))}
              </div>
            </AdminSection>
          </TabPanel>
          <TabPanel className="admin-view-panel" id="service">
            {clientService ? <AdminSection description="Solicitudes de atención de muestra, SLA y escalados simulados." title="Atención al cliente"><ClientServiceDashboardWidgets data={clientService} /></AdminSection> : null}
            <div className="admin-two-column">
              <AdminSection description="Informe de referencia generado con datos simulados." title="Informe de indicadores">{kpiReport ? <ReportPreviewPanel report={kpiReport} title="REPORT_ADMIN_KPIS" /> : null}</AdminSection>
              <AdminSection description="Actividad de muestra del panel." title="Actividad reciente"><OperationsActivityFeed items={dashboard?.activityFeed ?? []} /></AdminSection>
            </div>
          </TabPanel>
        </TabPanels>
      </Tabs>
    </AdminShell>
  )
}

export default DashboardPage
