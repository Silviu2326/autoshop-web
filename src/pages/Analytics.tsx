import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  useRevenueForecast,
  useWorkloadForecast,
  useCapacityOptimization,
  useShopPerformance,
  useRevenueForecastHistory,
  useWorkloadForecastHistory,
} from '../hooks/useAnalytics'
import {
  DollarSign,
  TrendingUp,
  Users,
  Wrench,
  Calendar,
  AlertTriangle,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  Activity,
} from 'lucide-react'

function KPICard({ title, value, change, icon: Icon, color }: {
  title: string
  value: string
  change?: number | null
  icon: any
  color: string
}) {
  return (
    <div className="bg-sentry-surface-card border border-sentry-hairline-violet rounded-lg p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-sentry-on-dark-muted">{title}</p>
          <p className="text-2xl font-bold text-white mt-1">{value}</p>
          {change !== null && change !== undefined && (
            <div className={`flex items-center gap-1 mt-2 text-sm ${change >= 0 ? 'text-sentry-lime' : 'text-sentry-pink'}`}>
              {change >= 0 ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
              <span>{change >= 0 ? '+' : ''}{change}% vs mes anterior</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon size={20} className="text-white" />
        </div>
      </div>
    </div>
  )
}

function RevenueChart({ forecast }: { forecast: any }) {
  if (!forecast?.breakdownByWeek?.length) return null

  const maxVal = Math.max(...forecast.breakdownByWeek.map((w: any) => w.highConfidence))
  const weeks = forecast.breakdownByWeek

  return (
    <div className="bg-sentry-surface-card border border-sentry-hairline-violet rounded-lg p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white">Proyección de Ingresos</h3>
        <span className="text-sm text-sentry-on-dark-muted">{forecast.period?.month}/{forecast.period?.year}</span>
      </div>
      <div className="space-y-3">
        {weeks.map((week: any) => (
          <div key={week.week}>
            <div className="flex items-center justify-between text-sm mb-1">
              <span className="text-sentry-on-dark-muted">Semana {week.week}</span>
              <span className="text-white font-medium">${week.projectedRevenue.toLocaleString()}</span>
            </div>
            <div className="relative h-6 bg-sentry-surface-elevated rounded-full overflow-hidden">
              <div
                className="absolute h-full bg-sentry-surface-card rounded-full opacity-30"
                style={{ width: `${(week.highConfidence / maxVal) * 100}%` }}
              />
              <div
                className="absolute h-full bg-sentry-surface-card rounded-full opacity-60"
                style={{ width: `${(week.projectedRevenue / maxVal) * 100}%` }}
              />
              <div
                className="absolute h-full bg-sentry-surface-card rounded-full"
                style={{ width: `${(week.lowConfidence / maxVal) * 100}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-sentry-on-dark-faint mt-1">
              <span>${week.lowConfidence.toLocaleString()}</span>
              <span>{week.appointmentCount} citas</span>
              <span>${week.highConfidence.toLocaleString()}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-3 gap-3 text-center">
        <div className="bg-sentry-surface-elevated rounded-lg p-3">
          <p className="text-xs text-sentry-on-dark-muted">Promedio</p>
          <p className="text-lg font-bold text-white">${forecast.avgMonthlyRevenue?.toLocaleString()}</p>
        </div>
        <div className="bg-sentry-surface-elevated rounded-lg p-3">
          <p className="text-xs text-sentry-on-dark-muted">Conversión</p>
          <p className="text-lg font-bold text-white">{(forecast.conversionRate * 100).toFixed(0)}%</p>
        </div>
        <div className="bg-sentry-surface-elevated rounded-lg p-3">
          <p className="text-xs text-sentry-on-dark-muted">Estacionalidad</p>
          <p className="text-lg font-bold text-white">{forecast.seasonalityFactor?.toFixed(2)}x</p>
        </div>
      </div>
    </div>
  )
}

function WorkloadCalendar({ forecast }: { forecast: any }) {
  if (!forecast?.dailyForecast?.length) return null

  const days = forecast.dailyForecast

  return (
    <div className="bg-sentry-surface-card border border-sentry-hairline-violet rounded-lg p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white">Capacidad de Trabajo</h3>
        <span className="text-sm text-sentry-on-dark-muted">Próximos 14 días</span>
      </div>
      <div className="grid grid-cols-7 gap-2">
        {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map(d => (
          <div key={d} className="text-center text-xs text-sentry-on-dark-faint font-medium">{d}</div>
        ))}
        {days.map((day: any) => {
          const color = day.status === 'overloaded' ? 'bg-sentry-pink/20 border-red-500/40 text-sentry-pink' :
            day.status === 'loaded' ? 'bg-sentry-warning/20 border-yellow-500/40 text-sentry-warning' :
            day.status === 'closed' ? 'bg-sentry-surface-elevated border-sentry-hairline-violet text-sentry-on-dark-faint' :
            'bg-sentry-lime/20 border-green-500/40 text-sentry-lime'

          return (
            <div
              key={day.date}
              className={`border rounded-lg p-2 text-center cursor-pointer hover:opacity-80 transition-opacity ${color}`}
              title={day.recommendation || `${day.scheduledHours}h / ${day.availableCapacity}h`}
            >
              <p className="text-xs font-bold">{day.dayName}</p>
              <p className="text-lg font-bold">{day.date.split('-')[2]}</p>
              <p className="text-xs">{day.utilization}%</p>
            </div>
          )
        })}
      </div>
      <div className="mt-4 flex items-center gap-4 text-xs">
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded bg-sentry-lime/20 border border-green-500/40" />
          <span className="text-sentry-on-dark-muted">Disponible</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded bg-sentry-warning/20 border border-yellow-500/40" />
          <span className="text-sentry-on-dark-muted">Cargado</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded bg-sentry-pink/20 border border-red-500/40" />
          <span className="text-sentry-on-dark-muted">Sobrecargado</span>
        </div>
      </div>
      {forecast.summary && (
        <div className="mt-4 grid grid-cols-2 gap-3 text-center">
          <div className="bg-sentry-surface-elevated rounded-lg p-3">
            <p className="text-xs text-sentry-on-dark-muted">Utilización Promedio</p>
            <p className="text-lg font-bold text-white">{forecast.summary.avgUtilization?.toFixed(1)}%</p>
          </div>
          <div className="bg-sentry-surface-elevated rounded-lg p-3">
            <p className="text-xs text-sentry-on-dark-muted">Días Sobrecargados</p>
            <p className="text-lg font-bold text-sentry-pink">{forecast.summary.overloadedDays}</p>
          </div>
        </div>
      )}
    </div>
  )
}

function RecommendationsPanel({ optimization }: { optimization: any }) {
  if (!optimization?.recommendations?.length) return null

  return (
    <div className="bg-sentry-surface-card border border-sentry-hairline-violet rounded-lg p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white">Recomendaciones de Capacidad</h3>
        <span className="text-xs text-sentry-on-dark-muted">{optimization.recommendations.length} activas</span>
      </div>
      <div className="space-y-3">
        {optimization.recommendations.slice(0, 5).map((rec: any, i: number) => (
          <div
            key={i}
            className={`border rounded-lg p-3 ${
              rec.priority === 'high' ? 'border-sentry-pink/40 bg-sentry-pink/10' :
              rec.priority === 'medium' ? 'border-sentry-warning/40 bg-sentry-warning/10' :
              'border-sentry-lime/40 bg-sentry-lime/10'
            }`}
          >
            <div className="flex items-start gap-2">
              <AlertTriangle size={16} className={`mt-0.5 ${
                rec.priority === 'high' ? 'text-sentry-pink' :
                rec.priority === 'medium' ? 'text-sentry-warning' :
                'text-sentry-lime'
              }`} />
              <div>
                <p className="text-sm font-medium text-white">{rec.message}</p>
                <p className="text-xs text-sentry-on-dark-muted mt-1">{rec.suggestion}</p>
                {rec.date && (
                  <p className="text-xs text-sentry-on-dark-faint mt-1">{rec.dayName} {rec.date}</p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function WorkOrdersStatusChart({ performance }: { performance: any }) {
  if (!performance?.workOrders) return null
  const wo = performance.workOrders
  const total = wo.total || 1

  return (
    <div className="bg-sentry-surface-card border border-sentry-hairline-violet rounded-lg p-5">
      <h3 className="text-lg font-semibold text-white mb-4">Estado de Órdenes</h3>
      <div className="space-y-3">
        {[
          { label: 'Completadas', value: wo.completed, color: 'bg-sentry-lime', pct: (wo.completed / total) * 100 },
          { label: 'En Progreso', value: wo.inProgress, color: 'bg-sentry-warning', pct: (wo.inProgress / total) * 100 },
          { label: 'Pendientes', value: wo.pending, color: 'bg-orange-500', pct: (wo.pending / total) * 100 },
          { label: 'Otras', value: wo.total - wo.completed - wo.inProgress - wo.pending, color: 'bg-sentry-on-dark-faint', pct: ((wo.total - wo.completed - wo.inProgress - wo.pending) / total) * 100 },
        ].filter(d => d.value > 0).map(d => (
          <div key={d.label}>
            <div className="flex items-center justify-between text-sm mb-1">
              <span className="text-sentry-on-dark-muted">{d.label}</span>
              <span className="text-white">{d.value}</span>
            </div>
            <div className="h-2 bg-sentry-surface-elevated rounded-full overflow-hidden">
              <div className={`h-full ${d.color} rounded-full`} style={{ width: `${d.pct}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function AnalyticsPage() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<'overview' | 'revenue' | 'workload' | 'capacity'>('overview')

  const { data: revenueForecast, isLoading: revenueLoading } = useRevenueForecast()
  const { data: workloadForecast, isLoading: workloadLoading } = useWorkloadForecast()
  const { data: capacityOptimization, isLoading: capacityLoading } = useCapacityOptimization()
  const { data: shopPerformance, isLoading: performanceLoading } = useShopPerformance()
  const { data: revenueHistory } = useRevenueForecastHistory(6)
  const { data: workloadHistory } = useWorkloadForecastHistory(14)

  const isLoading = revenueLoading || workloadLoading || capacityLoading || performanceLoading

  return (
    <div className="min-h-screen bg-sentry-surface-card text-white">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <BarChart3 size={28} className="text-sentry-on-dark" />
              Analítica Predictiva
            </h1>
            <p className="text-sentry-on-dark-muted mt-1">Dashboard de rendimiento y pronósticos</p>
          </div>
          <button
            onClick={() => navigate('/predictive-maintenance')}
            className="flex items-center gap-2 px-4 py-2 bg-sentry-surface-card rounded-lg text-sm font-medium hover:bg-sentry-surface-card transition-colors"
          >
            <Wrench size={16} />
            Mantenimiento Predictivo
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {[
            { id: 'overview', label: 'Vista General', icon: Activity },
            { id: 'revenue', label: 'Ingresos', icon: DollarSign },
            { id: 'workload', label: 'Carga de Trabajo', icon: Calendar },
            { id: 'capacity', label: 'Capacidad', icon: Users },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-sentry-surface-card text-white'
                  : 'bg-sentry-surface-card text-sentry-on-dark-muted hover:text-white'
              }`}
            >
              <tab.icon size={16} />
              {tab.label}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <RefreshCw size={32} className="text-sentry-on-dark animate-spin" />
          </div>
        ) : (
          <div className="space-y-6">
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <KPICard
                    title="Ingresos (30 días)"
                    value={`$${shopPerformance?.revenue?.total?.toLocaleString() || '0'}`}
                    change={shopPerformance?.revenue?.changeFromPrev}
                    icon={DollarSign}
                    color="bg-sentry-surface-card"
                  />
                  <KPICard
                    title="Órdenes Completadas"
                    value={String(shopPerformance?.workOrders?.completed || 0)}
                    icon={Wrench}
                    color="bg-sentry-lime"
                  />
                  <KPICard
                    title="Clientes Nuevos"
                    value={String(shopPerformance?.customers?.new || 0)}
                    icon={Users}
                    color="bg-sentry-electric-blue"
                  />
                  <KPICard
                    title="Margen de Beneficio"
                    value={`${shopPerformance?.revenue?.profitMargin?.toFixed(1) || 0}%`}
                    icon={TrendingUp}
                    color="bg-sentry-violet"
                  />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <RevenueChart forecast={revenueForecast} />
                  <WorkloadCalendar forecast={workloadForecast} />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <WorkOrdersStatusChart performance={shopPerformance} />
                  <RecommendationsPanel optimization={capacityOptimization} />
                </div>

                {shopPerformance && (
                  <div className="bg-sentry-surface-card border border-sentry-hairline-violet rounded-lg p-5">
                    <h3 className="text-lg font-semibold text-white mb-4">Detalles del Período</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <p className="text-xs text-sentry-on-dark-muted">Ticket Promedio</p>
                        <p className="text-lg font-bold text-white">${shopPerformance.revenue?.avgOrderValue?.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-xs text-sentry-on-dark-muted">Tiempo Reparación</p>
                        <p className="text-lg font-bold text-white">{shopPerformance.efficiency?.avgRepairTimeHours?.toFixed(1)}h</p>
                      </div>
                      <div>
                        <p className="text-xs text-sentry-on-dark-muted">Total Clientes</p>
                        <p className="text-lg font-bold text-white">{shopPerformance.customers?.total}</p>
                      </div>
                      <div>
                        <p className="text-xs text-sentry-on-dark-muted">Vehículos</p>
                        <p className="text-lg font-bold text-white">{shopPerformance.vehicles?.total}</p>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Revenue Tab */}
            {activeTab === 'revenue' && (
              <div className="space-y-6">
                <RevenueChart forecast={revenueForecast} />
                {revenueHistory && revenueHistory.length > 0 && (
                  <div className="bg-sentry-surface-card border border-sentry-hairline-violet rounded-lg p-5">
                    <h3 className="text-lg font-semibold text-white mb-4">Historial de Pronósticos</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-sentry-on-dark-muted border-b border-sentry-hairline-violet">
                            <th className="text-left py-2">Período</th>
                            <th className="text-right py-2">Proyectado</th>
                            <th className="text-right py-2">Rango</th>
                            <th className="text-right py-2">Citas</th>
                          </tr>
                        </thead>
                        <tbody>
                          {revenueHistory.map((f: any) => (
                            <tr key={f.id} className="border-b border-sentry-hairline-violet hover:bg-sentry-surface-elevated">
                              <td className="py-2 text-white">
                                {new Date(f.periodStart).toLocaleDateString('es')} - {new Date(f.periodEnd).toLocaleDateString('es')}
                              </td>
                              <td className="py-2 text-right text-white">${Number(f.projectedRevenue).toLocaleString()}</td>
                              <td className="py-2 text-right text-sentry-on-dark-muted">
                                ${Number(f.confidenceLow).toLocaleString()} - ${Number(f.confidenceHigh).toLocaleString()}
                              </td>
                              <td className="py-2 text-right text-sentry-on-dark-muted">{f.projectedAppointmentCount}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Workload Tab */}
            {activeTab === 'workload' && (
              <div className="space-y-6">
                <WorkloadCalendar forecast={workloadForecast} />
                {workloadHistory && workloadHistory.length > 0 && (
                  <div className="bg-sentry-surface-card border border-sentry-hairline-violet rounded-lg p-5">
                    <h3 className="text-lg font-semibold text-white mb-4">Historial de Capacidad</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {workloadHistory.map((f: any) => (
                        <div key={f.id} className="bg-sentry-surface-elevated rounded-lg p-3">
                          <p className="text-xs text-sentry-on-dark-muted">{new Date(f.forecastDate).toLocaleDateString('es', { weekday: 'short', day: 'numeric', month: 'short' })}</p>
                          <p className="text-lg font-bold text-white">{f.utilizationPct}% utilizado</p>
                          <p className="text-xs text-sentry-on-dark-faint">{f.scheduledHours}h / {f.totalBayHours}h</p>
                          {f.overloadFlag && <span className="text-xs text-sentry-pink">Sobrecarga</span>}
                          {f.underloadFlag && <span className="text-xs text-sentry-lime">Disponible</span>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Capacity Tab */}
            {activeTab === 'capacity' && (
              <div className="space-y-6">
                <RecommendationsPanel optimization={capacityOptimization} />
                {capacityOptimization?.mechanicProductivity && (
                  <div className="bg-sentry-surface-card border border-sentry-hairline-violet rounded-lg p-5">
                    <h3 className="text-lg font-semibold text-white mb-4">Productividad por Mecánico</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {capacityOptimization.mechanicProductivity.map((mp: any) => (
                        <div key={mp.mechanicId} className="bg-sentry-surface-elevated rounded-lg p-4">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-white">Mecánico {mp.mechanicId.slice(0, 8)}</span>
                            <span className={`text-sm font-bold ${mp.efficiency >= 80 ? 'text-sentry-lime' : mp.efficiency >= 60 ? 'text-sentry-warning' : 'text-sentry-pink'}`}>
                              {mp.efficiency}%
                            </span>
                          </div>
                          <div className="mt-2 h-2 bg-sentry-surface-card rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${mp.efficiency >= 80 ? 'bg-sentry-lime' : mp.efficiency >= 60 ? 'bg-sentry-warning' : 'bg-sentry-pink'}`}
                              style={{ width: `${mp.efficiency}%` }}
                            />
                          </div>
                          <div className="flex items-center justify-between mt-2 text-xs text-sentry-on-dark-muted">
                            <span>{mp.billableHours}h facturables</span>
                            <span>{mp.totalHours}h total</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
