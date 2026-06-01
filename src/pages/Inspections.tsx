import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../utils/api'
import { Search, Plus, ClipboardList, CheckCircle, XCircle, Wrench, Car, AlertCircle, ChevronDown, ChevronUp, Loader2, FileCheck } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

interface Inspection {
  id: string
  templateName: string
  status: string
  overallScore: number | null
  findings: { area: string; condition: string; notes: string }[]
  recommendations: string | null
  customerApproved: boolean
  createdAt: string
  vehicle: { make: string; model: string; year: number; licensePlate: string | null } | null
  mechanic: { firstName: string; lastName: string } | null
  workOrder: { woNumber: string; title: string } | null
  photos: { photoUrl: string; area: string | null; condition: string | null; notes: string | null }[]
}

const conditionLabels: Record<string, { label: string; color: string }> = {
  good: { label: 'Bueno', color: 'text-sentry-lime' },
  fair: { label: 'Regular', color: 'text-sentry-violet' },
  poor: { label: 'Deficiente', color: 'text-sentry-pink' },
  critical: { label: 'Crítico', color: 'text-sentry-pink' },
}

const statusLabels: Record<string, { label: string; className: string }> = {
  in_progress: { label: 'En Progreso', className: 'badge-in-progress' },
  completed: { label: 'Completada', className: 'badge-completed' },
  pending: { label: 'Pendiente', className: 'badge-pending' },
  customer_review: { label: 'En Revisión Cliente', className: 'badge-approved' },
}

export function InspectionsPage() {
  const [search, setSearch] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [detailInspection, setDetailInspection] = useState<Inspection | null>(null)
  const [expandedFinding, setExpandedFinding] = useState<number | null>(null)
  const [createForm, setCreateForm] = useState({
    workOrderId: '',
    vehicleId: '',
    templateName: 'Inspección General 30 Puntos',
    findings: [] as { area: string; condition: string; notes: string }[],
    recommendations: '',
  })
  const [error, setError] = useState<string | null>(null)

  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['inspections'],
    queryFn: async () => {
      const res = await api.get('/inspections')
      return res.data
    },
  })

  const { data: workOrdersData } = useQuery({
    queryKey: ['work-orders-for-inspection'],
    queryFn: async () => {
      const res = await api.get('/work-orders?status=in_progress')
      return res.data
    },
    enabled: showCreate,
  })

  const { data: vehiclesData } = useQuery({
    queryKey: ['vehicles-dropdown-inspection'],
    queryFn: async () => {
      const res = await api.get('/vehicles')
      return res.data
    },
    enabled: showCreate,
  })

  const createMutation = useMutation({
    mutationFn: async (body: any) => {
      const res = await api.post('/inspections', body)
      return res.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inspections'] })
      setShowCreate(false)
      setCreateForm({ workOrderId: '', vehicleId: '', templateName: 'Inspección General 30 Puntos', findings: [], recommendations: '' })
      setError(null)
    },
    onError: (err: any) => setError(err.response?.data?.error || 'Error al crear inspección'),
  })

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const res = await api.patch(`/inspections/${id}`, data)
      return res.data
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['inspections'] }),
  })

  const inspections: Inspection[] = data?.inspections || []
  const filtered = inspections.filter((ins) =>
    ins.templateName.toLowerCase().includes(search.toLowerCase()) ||
    ins.vehicle?.make?.toLowerCase().includes(search.toLowerCase()) ||
    ins.vehicle?.model?.toLowerCase().includes(search.toLowerCase()) ||
    ins.mechanic?.firstName?.toLowerCase().includes(search.toLowerCase())
  )

  const addFinding = () => {
    setCreateForm({
      ...createForm,
      findings: [...createForm.findings, { area: '', condition: 'good', notes: '' }],
    })
  }

  const updateFinding = (index: number, field: string, value: string) => {
    const newFindings = [...createForm.findings]
    newFindings[index] = { ...newFindings[index], [field]: value }
    setCreateForm({ ...createForm, findings: newFindings })
  }

  const removeFinding = (index: number) => {
    setCreateForm({ ...createForm, findings: createForm.findings.filter((_, i) => i !== index) })
  }

  const handleSave = () => {
    if (!createForm.vehicleId || !createForm.templateName) {
      setError('Vehículo y plantilla son obligatorios')
      return
    }
    createMutation.mutate(createForm)
  }

  const getScoreColor = (score: number | null) => {
    if (score === null) return 'text-sentry-on-dark-muted'
    if (score >= 90) return 'text-sentry-lime'
    if (score >= 70) return 'text-sentry-violet'
    if (score >= 50) return 'text-sentry-pink'
    return 'text-sentry-pink'
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-h-md font-display text-white">Inspecciones Digitales</h1>
          <p className="text-sm text-sentry-on-dark-muted mt-1">Inspecciones de vehículos con reporte visual</p>
        </div>
        <button onClick={() => { setShowCreate(true); setError(null) }} className="btn-primary">
          <Plus className="h-4 w-4 mr-2" />
          Nueva Inspección
        </button>
      </div>

      {/* Search */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-sentry-on-dark-muted" />
          <input
            type="text"
            placeholder="Buscar inspecciones..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-10"
          />
        </div>
      </div>

      {/* Inspections list */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {isLoading ? (
          <div className="col-span-full card p-12 flex flex-col items-center gap-3">
            <Loader2 className="h-6 w-6 animate-spin text-sentry-violet" />
            <span className="text-sm text-sentry-on-dark-muted">Cargando inspecciones...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="col-span-full card p-12 flex flex-col items-center gap-3">
            <ClipboardList className="h-10 w-10 text-sentry-on-dark-muted/40" />
            <p className="text-sm text-sentry-on-dark-muted">No hay inspecciones</p>
            <button onClick={() => setShowCreate(true)} className="text-sm text-sentry-lime hover:underline">
              Crear primera inspección
            </button>
          </div>
        ) : (
          filtered.map((ins) => (
            <div
              key={ins.id}
              className="card p-5 cursor-pointer hover:border-sentry-violet/50 transition-colors"
              onClick={() => setDetailInspection(ins)}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-sm font-bold text-white">{ins.templateName}</h3>
                  <p className="text-xs text-sentry-on-dark-muted">
                    {format(new Date(ins.createdAt), 'dd MMM yyyy', { locale: es })}
                  </p>
                </div>
                <span className={statusLabels[ins.status]?.className || 'pill-dark'}>
                  {statusLabels[ins.status]?.label || ins.status}
                </span>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm">
                  <Car className="h-4 w-4 text-sentry-on-dark-muted" />
                  <span className="text-white">
                    {ins.vehicle?.make} {ins.vehicle?.model} {ins.vehicle?.year}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Wrench className="h-4 w-4 text-sentry-on-dark-muted" />
                  <span className="text-sentry-on-dark-muted">
                    {ins.mechanic?.firstName} {ins.mechanic?.lastName}
                  </span>
                </div>
                {ins.workOrder && (
                  <div className="flex items-center gap-2 text-sm">
                    <FileCheck className="h-4 w-4 text-sentry-on-dark-muted" />
                    <span className="text-sentry-on-dark-muted">{ins.workOrder.woNumber}</span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-sentry-hairline-violet">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-sentry-on-dark-muted">Hallazgos:</span>
                  <span className="text-sm text-white font-medium">{ins.findings?.length || 0}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-sentry-on-dark-muted">Puntuación:</span>
                  <span className={`text-sm font-bold ${getScoreColor(ins.overallScore)}`}>
                    {ins.overallScore !== null ? `${ins.overallScore}/100` : 'N/A'}
                  </span>
                </div>
              </div>

              {ins.customerApproved && (
                <div className="mt-3 flex items-center gap-2 text-xs text-sentry-lime">
                  <CheckCircle className="h-4 w-4" />
                  Aprobado por el cliente
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Detail Modal */}
      {detailInspection && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="card max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-h-sm font-display text-white">{detailInspection.templateName}</h2>
              <button onClick={() => setDetailInspection(null)} className="p-1 rounded hover:bg-sentry-violet-deep text-sentry-on-dark-muted">
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-6">
              {/* Vehicle info */}
              <div className="grid grid-cols-2 gap-4 p-4 rounded-lg bg-sentry-night border border-sentry-hairline-violet">
                <div className="flex items-center gap-2">
                  <Car className="h-4 w-4 text-sentry-on-dark-muted" />
                  <div>
                    <div className="text-sm text-white font-medium">
                      {detailInspection.vehicle?.make} {detailInspection.vehicle?.model} {detailInspection.vehicle?.year}
                    </div>
                    <div className="text-xs text-sentry-on-dark-muted">{detailInspection.vehicle?.licensePlate || 'Sin placa'}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Wrench className="h-4 w-4 text-sentry-on-dark-muted" />
                  <div>
                    <div className="text-sm text-white">
                      {detailInspection.mechanic?.firstName} {detailInspection.mechanic?.lastName}
                    </div>
                    <div className="text-xs text-sentry-on-dark-muted">Mecánico</div>
                  </div>
                </div>
              </div>

              {/* Score */}
              {detailInspection.overallScore !== null && (
                <div className="flex items-center gap-3">
                  <div className={`text-3xl font-bold ${getScoreColor(detailInspection.overallScore)}`}>
                    {detailInspection.overallScore}
                  </div>
                  <div className="text-sm text-sentry-on-dark-muted">/ 100 puntos</div>
                </div>
              )}

              {/* Findings */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-3">
                  Hallazgos ({detailInspection.findings?.length || 0})
                </h3>
                <div className="space-y-2">
                  {(detailInspection.findings || []).map((finding, i) => (
                    <div
                      key={i}
                      className="p-3 rounded-lg bg-sentry-night border border-sentry-hairline-violet cursor-pointer"
                      onClick={() => setExpandedFinding(expandedFinding === i ? null : i)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className={`text-sm font-medium ${conditionLabels[finding.condition]?.color || 'text-white'}`}>
                            {finding.area}
                          </span>
                          <span className="text-xs pill-dark">
                            {conditionLabels[finding.condition]?.label || finding.condition}
                          </span>
                        </div>
                        {expandedFinding === i ? <ChevronUp className="h-4 w-4 text-sentry-on-dark-muted" /> : <ChevronDown className="h-4 w-4 text-sentry-on-dark-muted" />}
                      </div>
                      {expandedFinding === i && finding.notes && (
                        <div className="mt-2 text-sm text-sentry-on-dark-muted border-t border-sentry-hairline-violet pt-2">
                          {finding.notes}
                        </div>
                      )}
                    </div>
                  ))}
                  {(!detailInspection.findings || detailInspection.findings.length === 0) && (
                    <p className="text-sm text-sentry-on-dark-muted">Sin hallazgos registrados</p>
                  )}
                </div>
              </div>

              {/* Recommendations */}
              {detailInspection.recommendations && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-2">
                    Recomendaciones
                  </h3>
                  <p className="text-sm text-sentry-on-dark-muted">{detailInspection.recommendations}</p>
                </div>
              )}

              {/* Photos */}
              {detailInspection.photos && detailInspection.photos.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-3">
                    Fotos
                  </h3>
                  <div className="grid grid-cols-3 gap-2">
                    {detailInspection.photos.map((photo, i) => (
                      <div key={i} className="aspect-square rounded-lg bg-sentry-night border border-sentry-hairline-violet flex items-center justify-center overflow-hidden">
                        <img src={photo.photoUrl} alt={photo.area || 'Foto'} className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-4 border-t border-sentry-hairline-violet">
                {detailInspection.status === 'in_progress' && (
                  <button
                    onClick={() => {
                      updateMutation.mutate({ id: detailInspection.id, data: { status: 'completed' } })
                      setDetailInspection(null)
                    }}
                    className="btn-primary"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Marcar Completada
                  </button>
                )}
                <button onClick={() => setDetailInspection(null)} className="btn-ghost">Cerrar</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="card max-w-lg w-full max-h-[90vh] overflow-y-auto p-6">
            <h2 className="text-h-sm font-display text-white mb-4">Nueva Inspección</h2>
            {error && (
              <div className="mb-4 p-3 rounded-lg bg-sentry-pink/10 border border-sentry-pink/30 text-sentry-pink text-sm flex items-center gap-2">
                <AlertCircle className="h-4 w-4" />
                {error}
              </div>
            )}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Plantilla</label>
                <select
                  value={createForm.templateName}
                  onChange={(e) => setCreateForm({ ...createForm, templateName: e.target.value })}
                  className="input-field"
                >
                  <option>Inspección General 30 Puntos</option>
                  <option>Inspección Frenos y Suspensión</option>
                  <option>Inspección Motor y Transmisión</option>
                  <option>Inspección Eléctrica</option>
                  <option>Inspección Pre-Compra</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Vehículo *</label>
                <select
                  value={createForm.vehicleId}
                  onChange={(e) => setCreateForm({ ...createForm, vehicleId: e.target.value })}
                  className="input-field"
                >
                  <option value="">Seleccionar vehículo...</option>
                  {(vehiclesData?.data || []).map((v: any) => (
                    <option key={v.id} value={v.id}>
                      {v.make} {v.model} {v.year} — {v.licensePlate || 'Sin placa'}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Orden de Trabajo (opcional)</label>
                <select
                  value={createForm.workOrderId}
                  onChange={(e) => setCreateForm({ ...createForm, workOrderId: e.target.value })}
                  className="input-field"
                >
                  <option value="">Sin orden asociada...</option>
                  {(workOrdersData?.workOrders || []).map((wo: any) => (
                    <option key={wo.id} value={wo.id}>
                      {wo.woNumber} — {wo.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Findings */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted">Hallazgos</label>
                  <button onClick={addFinding} className="text-xs text-sentry-lime hover:underline">
                    + Agregar hallazgo
                  </button>
                </div>
                <div className="space-y-2">
                  {createForm.findings.map((finding, i) => (
                    <div key={i} className="p-3 rounded-lg bg-sentry-night border border-sentry-hairline-violet space-y-2">
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="Área (ej: Frenos)"
                          value={finding.area}
                          onChange={(e) => updateFinding(i, 'area', e.target.value)}
                          className="input-field text-sm flex-1"
                        />
                        <select
                          value={finding.condition}
                          onChange={(e) => updateFinding(i, 'condition', e.target.value)}
                          className="input-field text-sm w-32"
                        >
                          <option value="good">Bueno</option>
                          <option value="fair">Regular</option>
                          <option value="poor">Deficiente</option>
                          <option value="critical">Crítico</option>
                        </select>
                        <button onClick={() => removeFinding(i)} className="p-1 text-sentry-pink hover:bg-sentry-pink/10 rounded">
                          <XCircle className="h-4 w-4" />
                        </button>
                      </div>
                      <textarea
                        placeholder="Notas del hallazgo..."
                        value={finding.notes}
                        onChange={(e) => updateFinding(i, 'notes', e.target.value)}
                        className="input-field text-sm min-h-[50px]"
                      />
                    </div>
                  ))}
                  {createForm.findings.length === 0 && (
                    <p className="text-sm text-sentry-on-dark-muted">Sin hallazgos. Haz clic en "Agregar hallazgo" para registrar uno.</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Recomendaciones</label>
                <textarea
                  value={createForm.recommendations}
                  onChange={(e) => setCreateForm({ ...createForm, recommendations: e.target.value })}
                  className="input-field min-h-[80px]"
                  placeholder="Recomendaciones generales..."
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => { setShowCreate(false); setError(null) }} className="btn-ghost">Cancelar</button>
              <button onClick={handleSave} className="btn-primary">Crear Inspección</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
