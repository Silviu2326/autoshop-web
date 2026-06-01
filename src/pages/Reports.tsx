import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '../utils/api'
import { BarChart3, Users, TrendingUp, Wrench, DollarSign, ArrowUpRight, Loader2, FileText } from 'lucide-react'

interface ReportData {
  revenue?: { period: string; total: number; labor: number; parts: number; count: number }[]
  customers?: { period: string; newCustomers: number; returningCustomers: number; totalVisits: number }[]
  workOrders?: { status: string; count: number; total: number }[]
  dashboard?: { totalRevenue: number; totalWorkOrders: number; totalCustomers: number; avgOrderValue: number; profitMargin: number; topServices: { name: string; count: number; revenue: number }[] }
  inventory?: { lowStockCount: number; outOfStockCount: number; totalValue: number; topMoving: { name: string; quantity: number }[] }
}

export function SimpleBarChart({ data, labelKey, valueKey, color = '#8058bc', height = 160 }: { data: any[]; labelKey: string; valueKey: string; color?: string; height?: number }) {
  if (!data?.length) return null
  const max = Math.max(...data.map((d) => Number(d[valueKey]) || 0))
  if (max === 0) return null
  const barWidth = Math.max(20, 280 / data.length)
  const gap = 8
  return (
    <svg width="100%" height={height} viewBox={`0 0 ${data.length * (barWidth + gap)} ${height}`} preserveAspectRatio="none">
      {data.map((d, i) => {
        const val = Number(d[valueKey]) || 0
        const h = (val / max) * (height - 30)
        return (
          <g key={i}>
            <rect x={i * (barWidth + gap) + gap / 2} y={height - h - 20} width={barWidth} height={h} fill={color} rx={3} />
            <text x={i * (barWidth + gap) + gap / 2 + barWidth / 2} y={height - h - 26} textAnchor="middle" fill="white" fontSize="10">
              {val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val}
            </text>
            <text x={i * (barWidth + gap) + gap / 2 + barWidth / 2} y={height - 4} textAnchor="middle" fill="#8a86a8" fontSize="9">
              {d[labelKey]}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

export function PieChart({ data, height = 140 }: { data: { label: string; value: number; color: string }[]; height?: number }) {
  if (!data?.length) return null
  const total = data.reduce((s, d) => s + d.value, 0)
  if (total === 0) return null
  let currentAngle = 0
  const cx = height / 2
  const cy = height / 2
  const r = height / 2 - 10
  return (
    <div className="flex items-center gap-4">
      <svg width={height} height={height} viewBox={`0 0 ${height} ${height}`}>
        {data.map((d, i) => {
          const angle = (d.value / total) * 360
          const startAngle = currentAngle
          currentAngle += angle
          const startRad = (startAngle * Math.PI) / 180
          const endRad = ((startAngle + angle) * Math.PI) / 180
          const x1 = cx + r * Math.cos(startRad)
          const y1 = cy + r * Math.sin(startRad)
          const x2 = cx + r * Math.cos(endRad)
          const y2 = cy + r * Math.sin(endRad)
          const largeArc = angle > 180 ? 1 : 0
          return (
            <path
              key={i}
              d={`M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`}
              fill={d.color}
              stroke="#150f23"
              strokeWidth={2}
            />
          )
        })}
      </svg>
      <div className="space-y-1">
        {data.map((d, i) => (
          <div key={i} className="flex items-center gap-2 text-xs">
            <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: d.color }} />
            <span className="text-sentry-on-dark-muted">{d.label}</span>
            <span className="text-white font-medium">{d.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function ReportsPage() {
  const [period, setPeriod] = useState('monthly')
  const [reportType, setReportType] = useState('dashboard')

  const { data, isLoading } = useQuery<ReportData>({
    queryKey: ['reports', reportType, period],
    queryFn: async () => {
      const res = await api.get(`/reports/${reportType}?period=${period}`)
      return res.data
    },
  })

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'revenue', label: 'Ingresos', icon: TrendingUp },
    { id: 'customer-activity', label: 'Clientes', icon: Users },
    { id: 'work-order-status', label: 'Órdenes', icon: Wrench },
  ]

  const revenueData = data?.revenue || []
  const customersData = data?.customers || []
  const workOrdersData = data?.workOrders || []
  const dashboard = data?.dashboard
  const inventory = data?.inventory

  const woStatusColors: Record<string, string> = {
    completed: '#c2ef4e',
    in_progress: '#8058bc',
    pending_approval: '#f59e0b',
    draft: '#6b7280',
    cancelled: '#ef4444',
    approved: '#10b981',
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-h-md font-display text-white">Reportes</h1>
        <p className="text-sm text-sentry-on-dark-muted mt-1">Análisis detallado del taller</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex gap-1 bg-sentry-night rounded-lg p-1 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setReportType(tab.id)}
              className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                reportType === tab.id
                  ? 'bg-sentry-violet-deep text-white'
                  : 'text-sentry-on-dark-muted hover:text-white'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </div>
        <select value={period} onChange={(e) => setPeriod(e.target.value)} className="input-field max-w-[160px]">
          <option value="daily">Diario</option>
          <option value="weekly">Semanal</option>
          <option value="monthly">Mensual</option>
          <option value="yearly">Anual</option>
        </select>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center gap-3 py-12">
          <Loader2 className="h-6 w-6 animate-spin text-sentry-violet" />
          <span className="text-sm text-sentry-on-dark-muted">Cargando reportes...</span>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Dashboard */}
          {reportType === 'dashboard' && dashboard && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="card p-4">
                  <div className="flex items-center justify-between mb-2">
                    <DollarSign className="h-5 w-5 text-sentry-lime" />
                    <ArrowUpRight className="h-4 w-4 text-sentry-lime" />
                  </div>
                  <div className="text-2xl font-bold text-white">${dashboard.totalRevenue?.toFixed(0) || '0'}</div>
                  <div className="text-xs text-sentry-on-dark-muted uppercase tracking-button">Ingresos Totales</div>
                </div>
                <div className="card p-4">
                  <div className="flex items-center justify-between mb-2">
                    <FileText className="h-5 w-5 text-sentry-violet" />
                    <span className="text-xs text-sentry-violet">{dashboard.totalWorkOrders || 0}</span>
                  </div>
                  <div className="text-2xl font-bold text-white">{dashboard.totalWorkOrders || 0}</div>
                  <div className="text-xs text-sentry-on-dark-muted uppercase tracking-button">Órdenes de Trabajo</div>
                </div>
                <div className="card p-4">
                  <div className="flex items-center justify-between mb-2">
                    <Users className="h-5 w-5 text-sentry-pink" />
                    <span className="text-xs text-sentry-pink">+{dashboard.totalCustomers || 0}</span>
                  </div>
                  <div className="text-2xl font-bold text-white">{dashboard.totalCustomers || 0}</div>
                  <div className="text-xs text-sentry-on-dark-muted uppercase tracking-button">Clientes</div>
                </div>
                <div className="card p-4">
                  <div className="flex items-center justify-between mb-2">
                    <TrendingUp className="h-5 w-5 text-sentry-lime" />
                    <span className="text-xs text-sentry-lime">{dashboard.profitMargin?.toFixed(1) || 0}%</span>
                  </div>
                  <div className="text-2xl font-bold text-white">${dashboard.avgOrderValue?.toFixed(0) || '0'}</div>
                  <div className="text-xs text-sentry-on-dark-muted uppercase tracking-button">Promedio por Orden</div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="card p-6">
                  <h3 className="text-sm font-bold text-white uppercase tracking-button mb-4">Servicios más Solicitados</h3>
                  {dashboard.topServices?.length ? (
                    <div className="space-y-3">
                      {dashboard.topServices.map((s, i) => (
                        <div key={i} className="flex items-center gap-3">
                          <span className="text-xs text-sentry-on-dark-muted w-5">{i + 1}</span>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-white truncate">{s.name}</span>
                              <span className="text-sentry-lime">${s.revenue.toFixed(0)}</span>
                            </div>
                            <div className="h-1.5 bg-sentry-night rounded-full mt-1 overflow-hidden">
                              <div
                                className="h-full bg-sentry-violet rounded-full"
                                style={{ width: `${Math.min(100, (s.count / (dashboard.topServices[0].count || 1)) * 100)}%` }}
                              />
                            </div>
                          </div>
                          <span className="text-xs text-sentry-on-dark-muted">{s.count}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-sentry-on-dark-muted">No hay datos disponibles</p>
                  )}
                </div>
                <div className="card p-6">
                  <h3 className="text-sm font-bold text-white uppercase tracking-button mb-4">Resumen de Inventario</h3>
                  {inventory ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-3 rounded-lg bg-sentry-night border border-sentry-hairline-violet">
                          <div className="text-lg font-bold text-sentry-pink">{inventory.lowStockCount}</div>
                          <div className="text-xs text-sentry-on-dark-muted">Productos con Stock Bajo</div>
                        </div>
                        <div className="p-3 rounded-lg bg-sentry-night border border-sentry-hairline-violet">
                          <div className="text-lg font-bold text-sentry-violet">{inventory.outOfStockCount}</div>
                          <div className="text-xs text-sentry-on-dark-muted">Sin Stock</div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between p-3 rounded-lg bg-sentry-night border border-sentry-hairline-violet">
                        <div className="text-sm text-white">Valor Total de Inventario</div>
                        <div className="text-lg font-bold text-sentry-lime">${inventory.totalValue?.toFixed(0) || '0'}</div>
                      </div>
                      <div>
                        <div className="text-xs text-sentry-on-dark-muted mb-2">Productos más movidos</div>
                        <div className="space-y-1">
                          {inventory.topMoving?.map((item, i) => (
                            <div key={i} className="flex items-center justify-between text-sm">
                              <span className="text-sentry-on-dark-muted">{item.name}</span>
                              <span className="text-white">{item.quantity} uds</span>
                            </div>
                          )) || <p className="text-xs text-sentry-on-dark-muted">No hay datos</p>}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-sentry-on-dark-muted">No hay datos de inventario</p>
                  )}
                </div>
              </div>
            </>
          )}

          {/* Revenue */}
          {reportType === 'revenue' && revenueData.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="card p-6">
                <h3 className="text-sm font-bold text-white uppercase tracking-button mb-4">Ingresos por Periodo</h3>
                <SimpleBarChart data={revenueData} labelKey="period" valueKey="total" color="#c2ef4e" />
              </div>
              <div className="card p-6">
                <h3 className="text-sm font-bold text-white uppercase tracking-button mb-4">Desglose: Mano de Obra vs Refacciones</h3>
                <SimpleBarChart data={revenueData} labelKey="period" valueKey="labor" color="#8058bc" height={140} />
                <div className="mt-2 flex items-center gap-4 text-xs">
                  <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-sentry-lime" /> Ingresos</span>
                  <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-sentry-violet" /> Mano de Obra</span>
                </div>
              </div>
              <div className="card p-6 lg:col-span-2">
                <h3 className="text-sm font-bold text-white uppercase tracking-button mb-4">Tabla de Ingresos</h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-sentry-hairline-violet">
                        <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Periodo</th>
                        <th className="text-right text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Órdenes</th>
                        <th className="text-right text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Mano de Obra</th>
                        <th className="text-right text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Refacciones</th>
                        <th className="text-right text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {revenueData.map((r, i) => (
                        <tr key={i} className="table-row-dark">
                          <td className="px-4 py-3 text-sm text-white">{r.period}</td>
                          <td className="px-4 py-3 text-sm text-white text-right">{r.count}</td>
                          <td className="px-4 py-3 text-sm text-sentry-violet text-right">${r.labor.toFixed(0)}</td>
                          <td className="px-4 py-3 text-sm text-sentry-lime text-right">${r.parts.toFixed(0)}</td>
                          <td className="px-4 py-3 text-sm text-white font-bold text-right">${r.total.toFixed(0)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Customer Activity */}
          {reportType === 'customer-activity' && customersData.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="card p-6">
                <h3 className="text-sm font-bold text-white uppercase tracking-button mb-4">Nuevos vs Clientes Recurrentes</h3>
                <SimpleBarChart data={customersData} labelKey="period" valueKey="newCustomers" color="#8058bc" height={140} />
                <div className="mt-2 text-xs text-sentry-on-dark-muted">Barras: nuevos clientes</div>
              </div>
              <div className="card p-6">
                <h3 className="text-sm font-bold text-white uppercase tracking-button mb-4">Visitas Totales</h3>
                <SimpleBarChart data={customersData} labelKey="period" valueKey="totalVisits" color="#c2ef4e" height={140} />
              </div>
              <div className="card p-6 lg:col-span-2">
                <h3 className="text-sm font-bold text-white uppercase tracking-button mb-4">Detalle de Actividad</h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-sentry-hairline-violet">
                        <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Periodo</th>
                        <th className="text-right text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Nuevos</th>
                        <th className="text-right text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Recurrentes</th>
                        <th className="text-right text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Visitas</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customersData.map((c, i) => (
                        <tr key={i} className="table-row-dark">
                          <td className="px-4 py-3 text-sm text-white">{c.period}</td>
                          <td className="px-4 py-3 text-sm text-sentry-violet text-right">{c.newCustomers}</td>
                          <td className="px-4 py-3 text-sm text-sentry-lime text-right">{c.returningCustomers}</td>
                          <td className="px-4 py-3 text-sm text-white font-bold text-right">{c.totalVisits}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Work Order Status */}
          {reportType === 'work-order-status' && workOrdersData.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="card p-6">
                <h3 className="text-sm font-bold text-white uppercase tracking-button mb-4">Distribución por Estado</h3>
                <PieChart
                  data={workOrdersData.map((wo) => ({
                    label: wo.status,
                    value: wo.count,
                    color: woStatusColors[wo.status] || '#6b7280',
                  }))}
                  height={140}
                />
              </div>
              <div className="card p-6">
                <h3 className="text-sm font-bold text-white uppercase tracking-button mb-4">Valor por Estado</h3>
                <SimpleBarChart data={workOrdersData} labelKey="status" valueKey="total" color="#8058bc" height={160} />
              </div>
              <div className="card p-6 lg:col-span-2">
                <h3 className="text-sm font-bold text-white uppercase tracking-button mb-4">Detalle de Órdenes</h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-sentry-hairline-violet">
                        <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Estado</th>
                        <th className="text-right text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Cantidad</th>
                        <th className="text-right text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Valor Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {workOrdersData.map((wo, i) => (
                        <tr key={i} className="table-row-dark">
                          <td className="px-4 py-3">
                            <span className="pill-dark">{wo.status}</span>
                          </td>
                          <td className="px-4 py-3 text-sm text-white text-right">{wo.count}</td>
                          <td className="px-4 py-3 text-sm text-white font-bold text-right">${wo.total.toFixed(0)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Empty states */}
          {!isLoading && (
            (reportType === 'revenue' && !revenueData.length) ||
            (reportType === 'customer-activity' && !customersData.length) ||
            (reportType === 'work-order-status' && !workOrdersData.length) ||
            (reportType === 'dashboard' && !dashboard)
          ) && (
            <div className="card p-12 flex flex-col items-center gap-3">
              <BarChart3 className="h-10 w-10 text-sentry-on-dark-muted/40" />
              <p className="text-sm text-sentry-on-dark-muted">No hay datos suficientes para este reporte</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
