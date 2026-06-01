import { useQuery } from '@tanstack/react-query'
import { api } from '../utils/api'
import { Wrench, Users, Car, DollarSign, TrendingUp, Clock, Calendar, AlertTriangle } from 'lucide-react'

export function DashboardPage() {
  const { data: report, isLoading } = useQuery({
    queryKey: ['reports-dashboard'],
    queryFn: async () => {
      const response = await api.get('/reports/dashboard')
      return response.data
    },
  })

  const { data: revenue } = useQuery({
    queryKey: ['reports-revenue'],
    queryFn: async () => {
      const response = await api.get('/reports/revenue?period=weekly')
      return response.data
    },
  })

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-32 bg-sentry-surface-card rounded-xl"></div>
        <div className="h-32 bg-sentry-surface-card rounded-xl"></div>
      </div>
    )
  }

  const kpi = report?.kpi || {}

  const statCards = [
    { name: 'Clientes', value: kpi.totalCustomers || 0, icon: Users, color: 'text-sentry-violet', bg: 'bg-sentry-violet-deep/30' },
    { name: 'Vehículos', value: kpi.totalVehicles || 0, icon: Car, color: 'text-sentry-lime', bg: 'bg-sentry-lime/10' },
    { name: 'Órdenes Activas', value: kpi.inProgressWorkOrders || 0, icon: Wrench, color: 'text-sentry-pink', bg: 'bg-sentry-pink/10' },
    { name: 'Órdenes 30d', value: kpi.totalWorkOrders || 0, icon: Clock, color: 'text-sentry-electric-blue', bg: 'bg-sentry-electric-blue/20' },
    { name: 'Ingresos 30d', value: `$${(kpi.totalRevenue || 0).toFixed(2)}`, icon: DollarSign, color: 'text-sentry-lime', bg: 'bg-sentry-lime/10' },
    { name: 'Ganancia 30d', value: `$${(kpi.totalProfit || 0).toFixed(2)}`, icon: TrendingUp, color: 'text-sentry-lime', bg: 'bg-sentry-lime/20' },
  ]

  const revenueChart = revenue?.chart || []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-h-md font-display text-white">Dashboard</h1>
        <p className="text-sm text-sentry-on-dark-muted mt-1">
          Resumen de tu taller
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((card) => (
          <div key={card.name} className="card p-5">
            <div className="flex items-center">
              <div className={`flex-shrink-0 p-3 rounded-lg ${card.bg}`}>
                <card.icon className={`h-6 w-6 ${card.color}`} />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-sentry-on-dark-muted">{card.name}</p>
                <p className="text-2xl font-bold text-white">{card.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Alerts */}
      {(kpi.lowStockItems > 0 || kpi.todayAppointments > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {kpi.lowStockItems > 0 && (
            <div className="card-spotlight p-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-5 w-5 text-sentry-pink" />
                <div>
                  <div className="text-sm font-medium text-white">{`${kpi.lowStockItems} productos con stock bajo`}</div>
                  <a href="/inventory" className="text-xs text-sentry-pink hover:underline">Ver inventario →</a>
                </div>
              </div>
            </div>
          )}
          {kpi.todayAppointments > 0 && (
            <div className="card p-4 bg-sentry-violet-deep/40">
              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-sentry-violet" />
                <div>
                  <div className="text-sm font-medium text-white">{`${kpi.todayAppointments} citas hoy`}</div>
                  <a href="/appointments" className="text-xs text-sentry-violet hover:underline">Ver citas →</a>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Revenue Chart */}
      <div className="card p-6">
        <h2 className="text-h-sm font-display text-white mb-4">Ingresos Semanales</h2>
        {revenueChart.length === 0 ? (
          <p className="text-sm text-sentry-on-dark-muted">No hay datos de ingresos recientes</p>
        ) : (
          <div className="space-y-3">
            {revenueChart.slice(-8).map((item: any, idx: number) => {
              const max = Math.max(...revenueChart.map((r: any) => r.revenue))
              const pct = max > 0 ? (item.revenue / max) * 100 : 0
              return (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-sentry-on-dark-muted">{item.period}</span>
                    <span className="text-white font-medium">${item.revenue.toFixed(2)}</span>
                  </div>
                  <div className="h-2 bg-sentry-surface-card rounded-full overflow-hidden">
                    <div
                      className="h-full bg-sentry-lime rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
