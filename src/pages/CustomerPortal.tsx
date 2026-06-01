import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '../utils/api'
import { Car, Wrench, FileText, Calendar, User, Clock, CheckCircle, AlertCircle, Loader2, MessageCircle, Camera, Sparkles } from 'lucide-react'
import { PhotoEstimateResult } from '../components/PhotoEstimateResult'
import { useAICopilot } from '../hooks/useAICopilot'

interface CustomerPortalData {
  me: {
    firstName: string
    lastName: string
    email: string
    phone: string
    totalSpent: string
    loyaltyPoints: number
  }
  vehicles: {
    id: string
    make: string
    model: string
    year: number
    licensePlate: string | null
    currentMileage: number | null
    lastServiceDate: string | null
  }[]
  workOrders: {
    id: string
    woNumber: string
    title: string
    status: string
    total: string
    createdAt: string
    vehicle: { make: string; model: string } | null
  }[]
  invoices: {
    id: string
    invoiceNumber: string
    status: string
    total: string
    dueDate: string
    paidAt: string | null
  }[]
  appointments: {
    id: string
    title: string
    scheduledDate: string
    status: string
    serviceType: string | null
  }[]
  estimates: {
    id: string
    status: string
    totalEstimate: string
    createdAt: string
    vehicleId: string | null
    analysis: Record<string, any>
  }[]
}

const statusLabels: Record<string, { label: string; className: string }> = {
  draft: { label: 'Borrador', className: 'badge-pending' },
  pending_approval: { label: 'Pendiente', className: 'badge-pending' },
  approved: { label: 'Aprobado', className: 'badge-approved' },
  in_progress: { label: 'En Progreso', className: 'badge-in-progress' },
  on_hold: { label: 'En Espera', className: 'badge-pending' },
  completed: { label: 'Completada', className: 'badge-completed' },
  cancelled: { label: 'Cancelada', className: 'badge-cancelled' },
  scheduled: { label: 'Programada', className: 'badge-pending' },
  confirmed: { label: 'Confirmada', className: 'badge-approved' },
  sent: { label: 'Enviada', className: 'badge-approved' },
  paid: { label: 'Pagada', className: 'badge-completed' },
  overdue: { label: 'Vencida', className: 'badge-cancelled' },
}

export function CustomerPortalPage() {
  const [activeTab, setActiveTab] = useState<'overview' | 'vehicles' | 'orders' | 'invoices' | 'appointments' | 'estimates'>('overview')
  const [selectedEstimate, setSelectedEstimate] = useState<string | null>(null)
  const [aiResponseOpen, setAiResponseOpen] = useState(false)
  const [aiResponseText, setAiResponseText] = useState('')
  const { generateResponseMutation } = useAICopilot()

  const { data, isLoading } = useQuery<CustomerPortalData>({
    queryKey: ['customer-portal'],
    queryFn: async () => {
      const res = await api.get('/customer-portal/me')
      return res.data
    },
  })

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-sentry-violet" />
        <span className="text-sentry-on-dark-muted">Cargando portal...</span>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-3">
        <AlertCircle className="h-8 w-8 text-sentry-pink" />
        <span className="text-sentry-on-dark-muted">No se pudo cargar el portal del cliente</span>
      </div>
    )
  }

  const { me, vehicles, workOrders, invoices, appointments } = data
  const estimates = data.estimates || []

  const handleGenerateResponse = async (workOrderId: string) => {
    const result = await generateResponseMutation.mutateAsync({ workOrderId, tone: 'friendly' })
    setAiResponseText(result.response)
    setAiResponseOpen(true)
  }

  const tabs = [
    { id: 'overview' as const, label: 'Resumen', icon: User },
    { id: 'vehicles' as const, label: 'Vehículos', icon: Car },
    { id: 'orders' as const, label: 'Órdenes', icon: Wrench },
    { id: 'estimates' as const, label: 'Estimaciones', icon: Camera },
    { id: 'invoices' as const, label: 'Facturas', icon: FileText },
    { id: 'appointments' as const, label: 'Citas', icon: Calendar },
  ]

  return (
    <div className="min-h-screen bg-sentry-canvas">
      {/* Header */}
      <div className="bg-sentry-night border-b border-sentry-hairline-violet">
        <div className="max-w-5xl mx-auto px-4 py-6">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-sentry-violet-deep flex items-center justify-center">
              <User className="h-6 w-6 text-sentry-lime" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">
                {me.firstName} {me.lastName}
              </h1>
              <p className="text-sm text-sentry-on-dark-muted">{me.email}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="max-w-5xl mx-auto px-4 mt-6">
        <div className="flex gap-1 bg-sentry-night rounded-lg p-1 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id)
                setSelectedEstimate(null)
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-sentry-violet-deep text-white'
                  : 'text-sentry-on-dark-muted hover:text-white'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* AI Response Modal */}
      {aiResponseOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="card max-w-lg w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-h-sm font-display text-white flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-sentry-lime" />
                Respuesta IA
              </h3>
              <button onClick={() => setAiResponseOpen(false)} className="text-sentry-on-dark-muted hover:text-white">✕</button>
            </div>
            <div className="p-4 rounded-lg bg-sentry-surface-card border border-sentry-hairline-violet text-sm text-sentry-on-dark-muted whitespace-pre-wrap">
              {aiResponseText}
            </div>
            <div className="flex justify-end mt-4">
              <button onClick={() => setAiResponseOpen(false)} className="btn-ghost">Cerrar</button>
            </div>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="max-w-5xl mx-auto px-4 py-6">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="card p-4">
                <p className="text-xs text-sentry-on-dark-muted uppercase tracking-button">Vehículos</p>
                <p className="text-2xl font-bold text-white mt-1">{vehicles.length}</p>
              </div>
              <div className="card p-4">
                <p className="text-xs text-sentry-on-dark-muted uppercase tracking-button">Órdenes</p>
                <p className="text-2xl font-bold text-white mt-1">{workOrders.length}</p>
              </div>
              <div className="card p-4">
                <p className="text-xs text-sentry-on-dark-muted uppercase tracking-button">Facturas</p>
                <p className="text-2xl font-bold text-white mt-1">{invoices.length}</p>
              </div>
              <div className="card p-4">
                <p className="text-xs text-sentry-on-dark-muted uppercase tracking-button">Puntos Fidelidad</p>
                <p className="text-2xl font-bold text-sentry-lime mt-1">{me.loyaltyPoints}</p>
              </div>
            </div>

            <div className="card p-4 space-y-4">
              <h2 className="text-sm font-bold text-white uppercase tracking-button">Actividad Reciente</h2>
              {workOrders.slice(0, 3).map((wo) => (
                <div key={wo.id} className="flex items-center justify-between py-2 border-b border-sentry-hairline-violet last:border-0">
                  <div>
                    <p className="text-sm text-white">{wo.title}</p>
                    <p className="text-xs text-sentry-on-dark-muted">
                      {wo.vehicle?.make} {wo.vehicle?.model} — {wo.woNumber}
                    </p>
                  </div>
                  <span className={statusLabels[wo.status]?.className || 'badge-pending'}>
                    {statusLabels[wo.status]?.label || wo.status}
                  </span>
                </div>
              ))}
              {workOrders.length === 0 && (
                <p className="text-sm text-sentry-on-dark-muted text-center py-4">Sin órdenes recientes</p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'vehicles' && (
          <div className="space-y-4">
            {vehicles.map((v) => (
              <div key={v.id} className="card p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-sentry-violet-deep">
                      <Car className="h-5 w-5 text-sentry-lime" />
                    </div>
                    <div>
                      <h3 className="text-white font-medium">
                        {v.make} {v.model} {v.year}
                      </h3>
                      <p className="text-sm text-sentry-on-dark-muted">
                        {v.licensePlate || 'Sin placa'} — {v.currentMileage?.toLocaleString() || '0'} km
                      </p>
                      {v.lastServiceDate && (
                        <p className="text-xs text-sentry-on-dark-muted mt-1">
                          Último servicio: {new Date(v.lastServiceDate).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {vehicles.length === 0 && (
              <div className="card py-12 text-center">
                <Car className="h-10 w-10 text-sentry-on-dark-muted/40 mx-auto mb-3" />
                <p className="text-sentry-on-dark-muted">No tienes vehículos registrados</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="space-y-4">
            {workOrders.map((wo) => (
              <div key={wo.id} className="card p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-white font-medium">{wo.title}</h3>
                    <p className="text-sm text-sentry-on-dark-muted">
                      {wo.vehicle?.make} {wo.vehicle?.model} — {wo.woNumber}
                    </p>
                    <p className="text-xs text-sentry-on-dark-muted mt-1">
                      {new Date(wo.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={statusLabels[wo.status]?.className || 'badge-pending'}>
                      {statusLabels[wo.status]?.label || wo.status}
                    </span>
                    <p className="text-sm text-white font-medium mt-2">${wo.total}</p>
                  </div>
                </div>
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => handleGenerateResponse(wo.id)}
                    disabled={generateResponseMutation.isPending}
                    className="btn-ghost text-xs flex items-center gap-1"
                  >
                    {generateResponseMutation.isPending && wo.id === (generateResponseMutation.variables as any)?.workOrderId ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <MessageCircle className="h-3.5 w-3.5" />
                    )}
                    Respuesta IA
                  </button>
                </div>
              </div>
            ))}
            {workOrders.length === 0 && (
              <div className="card py-12 text-center">
                <Wrench className="h-10 w-10 text-sentry-on-dark-muted/40 mx-auto mb-3" />
                <p className="text-sentry-on-dark-muted">No tienes órdenes de trabajo</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'estimates' && (
          <div className="space-y-4">
            {!selectedEstimate && (
              <>
                {estimates.length === 0 && (
                  <div className="card py-12 text-center">
                    <Camera className="h-10 w-10 text-sentry-on-dark-muted/40 mx-auto mb-3" />
                    <p className="text-sentry-on-dark-muted">No tienes estimaciones fotográficas</p>
                  </div>
                )}
                {estimates.map((est) => (
                  <div key={est.id} className="card p-4 cursor-pointer hover:border-sentry-violet transition-colors"
                    onClick={() => setSelectedEstimate(est.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-sentry-violet-deep">
                          <Camera className="h-5 w-5 text-sentry-lime" />
                        </div>
                        <div>
                          <p className="text-white font-medium">Estimación #{est.id.slice(0, 8)}</p>
                          <p className="text-xs text-sentry-on-dark-muted">
                            {new Date(est.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="pill-dark">{est.status}</span>
                        <p className="text-lg text-white font-bold mt-1">${est.totalEstimate}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </>
            )}
            {selectedEstimate && (
              <>
                <button
                  onClick={() => setSelectedEstimate(null)}
                  className="text-sm text-sentry-on-dark-muted hover:text-white mb-4 flex items-center gap-1"
                >
                  ← Volver a estimaciones
                </button>
                <PhotoEstimateResult estimateId={selectedEstimate} />
              </>
            )}
          </div>
        )}

        {activeTab === 'invoices' && (
          <div className="space-y-4">
            {invoices.map((inv) => (
              <div key={inv.id} className="card p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-white font-medium">{inv.invoiceNumber}</h3>
                    <p className="text-sm text-sentry-on-dark-muted">
                      Vence: {new Date(inv.dueDate).toLocaleDateString()}
                    </p>
                    {inv.paidAt && (
                      <p className="text-xs text-sentry-lime mt-1 flex items-center gap-1">
                        <CheckCircle className="h-3 w-3" />
                        Pagada el {new Date(inv.paidAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                  <div className="text-right">
                    <span className={statusLabels[inv.status]?.className || 'badge-pending'}>
                      {statusLabels[inv.status]?.label || inv.status}
                    </span>
                    <p className="text-sm text-white font-medium mt-2">${inv.total}</p>
                  </div>
                </div>
              </div>
            ))}
            {invoices.length === 0 && (
              <div className="card py-12 text-center">
                <FileText className="h-10 w-10 text-sentry-on-dark-muted/40 mx-auto mb-3" />
                <p className="text-sentry-on-dark-muted">No tienes facturas</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'appointments' && (
          <div className="space-y-4">
            {appointments.map((appt) => (
              <div key={appt.id} className="card p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-white font-medium">{appt.title}</h3>
                    <p className="text-sm text-sentry-on-dark-muted flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {new Date(appt.scheduledDate).toLocaleDateString()} {new Date(appt.scheduledDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    {appt.serviceType && (
                      <p className="text-xs text-sentry-on-dark-muted mt-1">{appt.serviceType}</p>
                    )}
                  </div>
                  <span className={statusLabels[appt.status]?.className || 'badge-pending'}>
                    {statusLabels[appt.status]?.label || appt.status}
                  </span>
                </div>
              </div>
            ))}
            {appointments.length === 0 && (
              <div className="card py-12 text-center">
                <Calendar className="h-10 w-10 text-sentry-on-dark-muted/40 mx-auto mb-3" />
                <p className="text-sentry-on-dark-muted">No tienes citas programadas</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
