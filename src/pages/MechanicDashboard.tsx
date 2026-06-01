import { useQuery } from '@tanstack/react-query'
import { api } from '../utils/api'
import { Loader2, Wrench, AlertTriangle, CheckCircle } from 'lucide-react'

export function MechanicDashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['mechanic-work-orders'],
    queryFn: async () => {
      const res = await api.get('/work-orders?status=in_progress')
      return res.data
    },
  })

  const workOrders = data?.data || []

  if (isLoading) {
    return (
      <div className="flex flex-col items-center gap-3 py-12">
        <Loader2 className="h-6 w-6 animate-spin text-sentry-violet" />
        <span className="text-sm text-sentry-on-dark-muted">Cargando órdenes...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-h-md font-display text-white">Panel de Mecánico</h1>
        <p className="text-sm text-sentry-on-dark-muted mt-1">Tus órdenes de trabajo asignadas</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card p-4">
          <div className="flex items-center gap-2 mb-1">
            <Wrench className="h-4 w-4 text-sentry-violet" />
          </div>
          <div className="text-2xl font-bold text-white">{workOrders.length}</div>
          <div className="text-xs text-sentry-on-dark-muted uppercase tracking-button">Asignadas</div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-2 mb-1">
            <AlertTriangle className="h-4 w-4 text-sentry-pink" />
          </div>
          <div className="text-2xl font-bold text-sentry-pink">
            {workOrders.filter((wo: any) => wo.priority === 'urgent').length}
          </div>
          <div className="text-xs text-sentry-on-dark-muted uppercase tracking-button">Urgentes</div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-2 mb-1">
            <CheckCircle className="h-4 w-4 text-sentry-lime" />
          </div>
          <div className="text-2xl font-bold text-sentry-lime">
            {workOrders.filter((wo: any) => wo.status === 'quality_check').length}
          </div>
          <div className="text-xs text-sentry-on-dark-muted uppercase tracking-button">Por Revisar</div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-sentry-hairline-violet">
                <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Orden</th>
                <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Vehículo</th>
                <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Servicio</th>
                <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Prioridad</th>
              </tr>
            </thead>
            <tbody>
              {workOrders.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-12">
                    <div className="flex flex-col items-center gap-3">
                      <Wrench className="h-10 w-10 text-sentry-on-dark-muted/40" />
                      <p className="text-sm text-sentry-on-dark-muted">Sin órdenes asignadas</p>
                    </div>
                  </td>
                </tr>
              ) : (
                workOrders.map((wo: any) => (
                  <tr key={wo.id} className="table-row-dark">
                    <td className="px-4 py-3 text-sm font-medium text-white">{wo.woNumber}</td>
                    <td className="px-4 py-3 text-sm text-sentry-on-dark-muted">{wo.vehicle?.make} {wo.vehicle?.model}</td>
                    <td className="px-4 py-3 text-sm text-white">{wo.title}</td>
                    <td className="px-4 py-3">
                      <span className={`pill-dark ${wo.priority === 'urgent' ? 'text-sentry-pink' : wo.priority === 'high' ? 'text-sentry-violet' : ''}`}>
                        {wo.priority}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
