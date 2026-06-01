import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../utils/api'
import { useDebounce } from '../hooks/useDebounce'
import { Pagination } from '../components/Pagination'
import { Plus, Search, Eye, Trash2, ArrowRight, FileText, Send, Download, Sparkles, Loader2, Star, Camera } from 'lucide-react'
import { useAICopilot } from '../hooks/useAICopilot'
import { useMarketing } from '../hooks/useMarketing'
import { PhotoEstimateUploader } from '../components/PhotoEstimateUploader'

const statusLabels: Record<string, { label: string; className: string }> = {
  draft: { label: 'Borrador', className: 'badge-pending' },
  pending_approval: { label: 'Pendiente', className: 'badge-pending' },
  approved: { label: 'Aprobado', className: 'badge-in-progress' },
  in_progress: { label: 'En Progreso', className: 'badge-in-progress' },
  on_hold: { label: 'En Espera', className: 'badge-cancelled' },
  quality_check: { label: 'Control Calidad', className: 'badge-in-progress' },
  completed: { label: 'Completado', className: 'badge-completed' },
  invoiced: { label: 'Facturado', className: 'badge-completed' },
  paid: { label: 'Pagado', className: 'badge-completed' },
  cancelled: { label: 'Cancelado', className: 'badge-cancelled' },
}

const statusFlow = [
  'draft', 'pending_approval', 'approved', 'in_progress', 'quality_check', 'completed', 'invoiced', 'paid'
]

export function WorkOrdersPage() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [offset, setOffset] = useState(0)
  const [limit, setLimit] = useState(20)
  const [showCreate, setShowCreate] = useState(false)
  const [showPhotoEstimate, setShowPhotoEstimate] = useState(false)
  const [selectedWO, setSelectedWO] = useState<any>(null)
  const [showDetail, setShowDetail] = useState(false)
  const queryClient = useQueryClient()
  const { requestReview } = useMarketing()

  const debouncedSearch = useDebounce(search, 400)

  const { data, isLoading } = useQuery({
    queryKey: ['work-orders', debouncedSearch, statusFilter, offset, limit],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (debouncedSearch) params.append('q', debouncedSearch)
      if (statusFilter) params.append('status', statusFilter)
      params.append('offset', String(offset))
      params.append('limit', String(limit))
      const res = await api.get(`/search/work-orders?${params.toString()}`)
      return res.data
    },
  })

  const { data: mechanics } = useQuery({
    queryKey: ['mechanics'],
    queryFn: async () => {
      const res = await api.get('/auth/mechanics')
      return res.data
    },
  })

  const { data: inventory } = useQuery({
    queryKey: ['inventory'],
    queryFn: async () => {
      const res = await api.get('/inventory')
      return res.data
    },
  })

  const createMutation = useMutation({
    mutationFn: async (body: any) => {
      const res = await api.post('/work-orders', body)
      return res.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['work-orders'] })
      setShowCreate(false)
    },
  })

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const res = await api.patch(`/work-orders/${id}`, data)
      return res.data
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['work-orders'] }),
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/work-orders/${id}`)
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['work-orders'] }),
  })

  const invoiceMutation = useMutation({
    mutationFn: async (workOrderId: string) => {
      const res = await api.post('/invoices', { workOrderId, dueDays: 15 })
      return res.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['work-orders'] })
      queryClient.invalidateQueries({ queryKey: ['invoices'] })
    },
  })

  const whatsappMutation = useMutation({
    mutationFn: async ({ customerId, message }: { customerId: string; message: string }) => {
      const res = await api.post('/communications/whatsapp', { customerId, message })
      return res.data
    },
  })

  const workOrders = data?.data || []
  const meta = data?.meta || { total: 0, limit, offset }

  const handleExport = () => {
    const params = new URLSearchParams()
    if (statusFilter) params.append('status', statusFilter)
    window.open(`${import.meta.env.VITE_API_URL || 'http://localhost:4000/api'}/export/work-orders?${params.toString()}`, '_blank')
  }

  const openDetail = (wo: any) => {
    setSelectedWO(wo)
    setShowDetail(true)
  }

  const advanceStatus = (wo: any) => {
    const currentIdx = statusFlow.indexOf(wo.status)
    if (currentIdx < statusFlow.length - 1) {
      const nextStatus = statusFlow[currentIdx + 1]
      updateMutation.mutate({ id: wo.id, data: { status: nextStatus } })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-h-md font-display text-white">Órdenes de Trabajo</h1>
          <p className="text-sm text-sentry-on-dark-muted mt-1">Gestiona el flujo de trabajo del taller</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleExport} className="btn-ghost">
            <Download className="h-4 w-4 mr-2" />Exportar CSV
          </button>
          <button onClick={() => setShowPhotoEstimate(true)} className="btn-primary bg-sentry-violet">
            <Camera className="h-4 w-4 mr-2" />Estimación por Foto
          </button>
          <button onClick={() => setShowCreate(true)} className="btn-primary">
            <Plus className="h-4 w-4 mr-2" />Nueva Orden
          </button>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-sentry-on-dark-muted" />
          <input type="text" placeholder="Buscar órdenes..." value={search} onChange={(e) => { setSearch(e.target.value); setOffset(0); }} className="input-field pl-10" />
        </div>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setOffset(0); }} className="input-field max-w-[180px]">
          <option value="">Todos</option>
          {Object.entries(statusLabels).map(([value, { label }]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-sentry-hairline-violet">
                <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Número</th>
                <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Título</th>
                <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Cliente</th>
                <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Vehículo</th>
                <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Mecánico</th>
                <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Estado</th>
                <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Total</th>
                <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={8} className="text-center py-8 text-sentry-on-dark-muted">Cargando...</td></tr>
              ) : workOrders.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-8 text-sentry-on-dark-muted">No hay órdenes</td></tr>
              ) : (
                workOrders.map((wo: any) => (
                  <tr key={wo.id} className="table-row-dark">
                    <td className="px-4 py-3 text-sm font-medium text-white">{wo.woNumber}</td>
                    <td className="px-4 py-3 text-sm text-white">{wo.title}</td>
                    <td className="px-4 py-3 text-sm text-sentry-on-dark-muted">{wo.customer?.firstName} {wo.customer?.lastName}</td>
                    <td className="px-4 py-3 text-sm text-sentry-on-dark-muted">{wo.vehicle?.make} {wo.vehicle?.model}</td>
                    <td className="px-4 py-3 text-sm text-sentry-on-dark-muted">{wo.mechanic?.firstName || '-'}</td>
                    <td className="px-4 py-3">
                      <span className={statusLabels[wo.status]?.className || 'pill-dark'}>
                        {statusLabels[wo.status]?.label || wo.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-white font-medium">${wo.total}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => openDetail(wo)} className="p-1 rounded hover:bg-sentry-violet-deep text-sentry-on-dark-muted" title="Ver">
                          <Eye className="h-4 w-4" />
                        </button>
                        {wo.status !== 'completed' && wo.status !== 'invoiced' && wo.status !== 'paid' && wo.status !== 'cancelled' && (
                          <button onClick={() => advanceStatus(wo)} className="p-1 rounded hover:bg-sentry-violet-deep text-sentry-lime" title="Avanzar estado">
                            <ArrowRight className="h-4 w-4" />
                          </button>
                        )}
                        {wo.status === 'completed' && (
                          <>
                            <button onClick={() => invoiceMutation.mutate(wo.id)} className="p-1 rounded hover:bg-sentry-violet-deep text-sentry-violet" title="Facturar">
                              <FileText className="h-4 w-4" />
                            </button>
                            <button onClick={() => requestReview.mutate(wo.id)} className="p-1 rounded hover:bg-sentry-violet-deep text-sentry-lime" title="Solicitar reseña">
                              <Star className="h-4 w-4" />
                            </button>
                          </>
                        )}
                        <button onClick={() => deleteMutation.mutate(wo.id)} className="p-1 rounded hover:bg-sentry-violet-deep text-sentry-pink" title="Eliminar">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          total={meta.total}
          limit={limit}
          offset={offset}
          onPageChange={setOffset}
          onLimitChange={setLimit}
        />
      </div>

      {/* Create Modal */}
      {showCreate && (
        <CreateWorkOrderModal onClose={() => setShowCreate(false)} onSubmit={createMutation.mutate} isLoading={createMutation.isPending} />
      )}

      {/* Detail Modal */}
      {showDetail && selectedWO && (
        <WorkOrderDetailModal
          wo={selectedWO}
          mechanics={mechanics?.mechanics || []}
          inventory={inventory?.inventory || []}
          onClose={() => { setShowDetail(false); setSelectedWO(null) }}
          onUpdate={(data: any) => updateMutation.mutate({ id: selectedWO.id, data })}
          onSendWhatsApp={(message: string) => whatsappMutation.mutate({ customerId: selectedWO.customerId, message })}
        />
      )}

      {/* Photo Estimate Modal */}
      {showPhotoEstimate && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="card max-w-lg w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-h-sm font-display text-white flex items-center gap-2">
                <Camera className="h-5 w-5 text-sentry-lime" />
                Estimación por Foto
              </h2>
              <button onClick={() => setShowPhotoEstimate(false)} className="text-sentry-on-dark-muted hover:text-white">✕</button>
            </div>
            <PhotoEstimateUploader
              customerId="temp"
              onComplete={() => {
                setShowPhotoEstimate(false)
              }}
            />
          </div>
        </div>
      )}
    </div>
  )
}

function CreateWorkOrderModal({ onClose, onSubmit, isLoading }: any) {
  const [form, setForm] = useState({
    customerId: '', vehicleId: '', title: '', description: '', priority: 'normal',
    estimatedLaborHours: '', laborRate: '', customerNotes: '',
  })
  const [aiLoading, setAiLoading] = useState(false)
  const { generateDescriptionMutation } = useAICopilot()

  const { data: customers } = useQuery({
    queryKey: ['customers-list'],
    queryFn: async () => {
      const res = await api.get('/customers')
      return res.data
    },
  })

  const { data: vehicles } = useQuery({
    queryKey: ['vehicles-list', form.customerId],
    queryFn: async () => {
      if (!form.customerId) return { data: [] }
      const res = await api.get(`/vehicles?customerId=${form.customerId}`)
      return res.data
    },
    enabled: !!form.customerId,
  })

  const handleGenerateDescription = async () => {
    if (!form.vehicleId || !form.customerNotes) return
    setAiLoading(true)
    try {
      const result = await generateDescriptionMutation.mutateAsync({
        vehicleId: form.vehicleId,
        customerNotes: form.customerNotes,
      })
      setForm({ ...form, description: result.response })
    } finally {
      setAiLoading(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({
      ...form,
      estimatedLaborHours: form.estimatedLaborHours ? parseFloat(form.estimatedLaborHours) : undefined,
      laborRate: form.laborRate ? parseFloat(form.laborRate) : undefined,
    })
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      <div className="card max-w-lg w-full max-h-[90vh] overflow-y-auto p-6">
        <h2 className="text-h-sm font-display text-white mb-4">Nueva Orden de Trabajo</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Cliente</label>
            <select required value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value, vehicleId: '' })} className="input-field">
              <option value="">Seleccionar...</option>
              {customers?.data?.map((c: any) => (
                <option key={c.id} value={c.id}>{c.firstName} {c.lastName} - {c.phone}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Vehículo</label>
            <select required value={form.vehicleId} onChange={(e) => setForm({ ...form, vehicleId: e.target.value })} className="input-field">
              <option value="">Seleccionar...</option>
              {vehicles?.data?.map((v: any) => (
                <option key={v.id} value={v.id}>{v.make} {v.model} {v.year}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Título</label>
            <input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Notas del Cliente</label>
            <textarea rows={2} value={form.customerNotes} onChange={(e) => setForm({ ...form, customerNotes: e.target.value })} className="input-field" placeholder="Describe lo que reportó el cliente..." />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleGenerateDescription}
              disabled={!form.vehicleId || !form.customerNotes || aiLoading || generateDescriptionMutation.isPending}
              className="btn-ghost text-xs flex items-center gap-1"
            >
              {aiLoading || generateDescriptionMutation.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              Generar descripción con IA
            </button>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Descripción</label>
            <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" placeholder="La descripción técnica aparecerá aquí..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Horas estimadas</label>
              <input type="number" step="0.5" value={form.estimatedLaborHours} onChange={(e) => setForm({ ...form, estimatedLaborHours: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Tarifa/hora</label>
              <input type="number" step="0.01" value={form.laborRate} onChange={(e) => setForm({ ...form, laborRate: e.target.value })} className="input-field" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Prioridad</label>
            <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className="input-field">
              <option value="low">Baja</option>
              <option value="normal">Normal</option>
              <option value="high">Alta</option>
              <option value="urgent">Urgente</option>
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={onClose} className="btn-ghost">Cancelar</button>
            <button type="submit" disabled={isLoading} className="btn-primary">{isLoading ? 'Creando...' : 'Crear Orden'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}

function WorkOrderDetailModal({ wo, mechanics, inventory, onClose, onUpdate, onSendWhatsApp }: any) {
  const [activeTab, setActiveTab] = useState('info')
  const [assignedTo, setAssignedTo] = useState(wo.assignedTo || '')
  const [status, setStatus] = useState(wo.status)
  const [whatsappMessage, setWhatsappMessage] = useState('')
  const [lineItems] = useState<any[]>(wo.items || [])
  const [newItem, setNewItem] = useState({ type: 'labor', description: '', quantity: 1, unitPrice: 0, unitCost: 0 })

  const queryClient = useQueryClient()

  const { data: photos } = useQuery({
    queryKey: ['wo-photos', wo.id],
    queryFn: async () => {
      const res = await api.get(`/inspections/work-order/${wo.id}/photos`)
      return res.data
    },
  })

  const addItemMutation = useMutation({
    mutationFn: async (item: any) => {
      const res = await api.post(`/work-orders/${wo.id}/items`, item)
      return res.data
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['work-orders'] }),
  })

  const tabs = [
    { id: 'info', label: 'Información' },
    { id: 'items', label: 'Líneas' },
    { id: 'photos', label: 'Fotos' },
    { id: 'communication', label: 'Comunicación' },
  ]

  const handleAddItem = () => {
    if (!newItem.description || newItem.unitPrice <= 0) return
    addItemMutation.mutate(newItem)
    setNewItem({ type: 'labor', description: '', quantity: 1, unitPrice: 0, unitCost: 0 })
  }

  const handleAddInventoryItem = (item: any) => {
    addItemMutation.mutate({
      type: 'part',
      description: item.name,
      quantity: 1,
      unitPrice: Number(item.unitPrice),
      unitCost: Number(item.unitCost),
      partNumber: item.partNumber,
    })
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      <div className="card max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-h-sm font-display text-white">{wo.woNumber}</h2>
            <p className="text-sm text-sentry-on-dark-muted">{wo.title}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded hover:bg-sentry-violet-deep text-sentry-on-dark-muted">✕</button>
        </div>

        <div className="flex gap-1 mb-4 border-b border-sentry-hairline-violet pb-1">
          {tabs.map((tab) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === tab.id ? 'bg-sentry-violet-deep text-white' : 'text-sentry-on-dark-muted hover:text-white'}`}>
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'info' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Estado</label>
                <select value={status} onChange={(e) => { setStatus(e.target.value); onUpdate({ status: e.target.value }) }} className="input-field">
                  {Object.entries(statusLabels).map(([value, { label }]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Asignar a</label>
                <select value={assignedTo} onChange={(e) => { setAssignedTo(e.target.value); onUpdate({ assignedTo: e.target.value }) }} className="input-field">
                  <option value="">Sin asignar</option>
                  {mechanics.map((m: any) => (
                    <option key={m.id} value={m.id}>{m.firstName} {m.lastName}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="card p-3">
                <div className="text-xs text-sentry-on-dark-muted uppercase">Cliente</div>
                <div className="text-sm text-white">{wo.customer?.firstName} {wo.customer?.lastName}</div>
                <div className="text-xs text-sentry-on-dark-muted">{wo.customer?.phone}</div>
              </div>
              <div className="card p-3">
                <div className="text-xs text-sentry-on-dark-muted uppercase">Vehículo</div>
                <div className="text-sm text-white">{wo.vehicle?.make} {wo.vehicle?.model} {wo.vehicle?.year}</div>
                <div className="text-xs text-sentry-on-dark-muted">{wo.vehicle?.licensePlate}</div>
              </div>
            </div>
            <div className="card p-3">
              <div className="text-xs text-sentry-on-dark-muted uppercase">Descripción</div>
              <div className="text-sm text-white mt-1">{wo.description || 'Sin descripción'}</div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="card p-3">
                <div className="text-xs text-sentry-on-dark-muted uppercase">Total</div>
                <div className="text-lg font-bold text-white">${wo.total}</div>
              </div>
              <div className="card p-3">
                <div className="text-xs text-sentry-on-dark-muted uppercase">Ganancia</div>
                <div className="text-lg font-bold text-sentry-lime">${wo.profit}</div>
              </div>
              <div className="card p-3">
                <div className="text-xs text-sentry-on-dark-muted uppercase">Margen</div>
                <div className="text-lg font-bold text-sentry-violet">{wo.profitMargin || 0}%</div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'items' && (
          <div className="space-y-4">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-sentry-hairline-violet">
                    <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-3 py-2">Tipo</th>
                    <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-3 py-2">Descripción</th>
                    <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-3 py-2">Cant</th>
                    <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-3 py-2">Precio</th>
                    <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-3 py-2">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {(lineItems || []).map((item: any, idx: number) => (
                    <tr key={idx} className="table-row-dark">
                      <td className="px-3 py-2 text-xs text-sentry-on-dark-muted">{item.type}</td>
                      <td className="px-3 py-2 text-sm text-white">{item.description}</td>
                      <td className="px-3 py-2 text-sm text-sentry-on-dark-muted">{item.quantity}</td>
                      <td className="px-3 py-2 text-sm text-sentry-on-dark-muted">${item.unitPrice}</td>
                      <td className="px-3 py-2 text-sm text-white font-medium">${item.totalPrice}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="border-t border-sentry-hairline-violet pt-4">
              <h3 className="text-sm font-bold text-white mb-2">Agregar línea</h3>
              <div className="grid grid-cols-5 gap-2">
                <input placeholder="Descripción" value={newItem.description} onChange={(e) => setNewItem({ ...newItem, description: e.target.value })} className="input-field col-span-2" />
                <input type="number" placeholder="Cant" value={newItem.quantity} onChange={(e) => setNewItem({ ...newItem, quantity: Number(e.target.value) })} className="input-field" />
                <input type="number" step="0.01" placeholder="Precio" value={newItem.unitPrice} onChange={(e) => setNewItem({ ...newItem, unitPrice: Number(e.target.value) })} className="input-field" />
                <button onClick={handleAddItem} className="btn-primary">Agregar</button>
              </div>
            </div>

            <div className="border-t border-sentry-hairline-violet pt-4">
              <h3 className="text-sm font-bold text-white mb-2">Agregar desde inventario</h3>
              <div className="grid grid-cols-2 gap-2 max-h-[200px] overflow-y-auto">
                {(inventory || []).map((item: any) => (
                  <button key={item.id} onClick={() => handleAddInventoryItem(item)} className="card p-2 text-left hover:bg-sentry-violet-deep/30 transition-colors">
                    <div className="text-sm text-white">{item.name}</div>
                    <div className="text-xs text-sentry-on-dark-muted">${item.unitPrice} — Stock: {item.quantityOnHand}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'photos' && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              {(photos?.photos || []).map((p: any, idx: number) => (
                <div key={idx} className="card p-2">
                  <img src={p.photoUrl} alt="" className="w-full h-24 object-cover rounded" />
                  <div className="text-xs text-sentry-on-dark-muted mt-1">{p.area || p.caption || 'Foto'}</div>
                </div>
              ))}
              {(photos?.photos || []).length === 0 && (
                <div className="col-span-3 text-center py-8 text-sentry-on-dark-muted">Sin fotos</div>
              )}
            </div>
            <div className="border-t border-sentry-hairline-violet pt-4">
              <h3 className="text-sm font-bold text-white mb-2">Subir foto (URL simulada)</h3>
              <div className="flex gap-2">
                <input placeholder="URL de la imagen" className="input-field flex-1" />
                <button className="btn-primary">Subir</button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'communication' && (
          <div className="space-y-4">
            <div className="card p-3">
              <div className="text-sm text-white mb-2">WhatsApp a {wo.customer?.phone}</div>
              <textarea
                value={whatsappMessage}
                onChange={(e) => setWhatsappMessage(e.target.value)}
                placeholder="Escribe mensaje..."
                className="input-field min-h-[80px]"
              />
              <button onClick={() => onSendWhatsApp(whatsappMessage)} className="btn-primary mt-2 w-full">
                <Send className="h-4 w-4 mr-2" />Enviar WhatsApp
              </button>
            </div>
            <div className="text-xs text-sentry-on-dark-muted">
              Nota: El envío de WhatsApp está en modo simulado. Para producción, integra WhatsApp Business API.
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

