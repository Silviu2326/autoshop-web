import { useState } from 'react'
import {
  ShieldCheck,
  CheckCircle,
  XCircle,
  Clock,
  Settings,
  Loader2,
  AlertTriangle,
  ChevronRight,
  Save,
  Trash2,
  Plus,
} from 'lucide-react'
import {
  useApprovalWorkflows,
  useApprovalRequests,
  useApprovalStats,
  useApproveRequest,
  useRejectRequest,
  useCreateWorkflow,
  useUpdateWorkflow,
  useDeleteWorkflow,
} from '../hooks/useApprovals'

export function ApprovalsPage() {
  const [activeTab, setActiveTab] = useState<'pending' | 'resolved' | 'config'>('pending')
  const { data: workflows, isLoading: wfLoading } = useApprovalWorkflows()
  const { data: pendingRequests } = useApprovalRequests('pending', 'all')
  const { data: resolvedRequests } = useApprovalRequests('all', 'all')
  const { data: stats } = useApprovalStats()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-h-md font-display text-white">Sistema de Aprobaciones</h1>
        <p className="text-sm text-sentry-on-dark-muted mt-1">Gestiona umbrales y solicitudes de aprobación</p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card p-4">
          <div className="flex items-center gap-2 mb-1">
            <Clock className="h-4 w-4 text-sentry-violet" />
          </div>
          <div className="text-2xl font-bold text-white">{stats?.pending || 0}</div>
          <div className="text-xs text-sentry-on-dark-muted uppercase tracking-button">Pendientes</div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-2 mb-1">
            <CheckCircle className="h-4 w-4 text-sentry-lime" />
          </div>
          <div className="text-2xl font-bold text-sentry-lime">{stats?.approvedToday || 0}</div>
          <div className="text-xs text-sentry-on-dark-muted uppercase tracking-button">Aprobadas Hoy</div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-2 mb-1">
            <ShieldCheck className="h-4 w-4 text-sentry-violet" />
          </div>
          <div className="text-2xl font-bold text-white">{stats?.avgResponseHours || 0}h</div>
          <div className="text-xs text-sentry-on-dark-muted uppercase tracking-button">Tiempo Respuesta</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-sentry-hairline-violet">
        {[
          { key: 'pending', label: 'Pendientes', icon: Clock },
          { key: 'resolved', label: 'Resueltas', icon: CheckCircle },
          { key: 'config', label: 'Configuración', icon: Settings },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as any)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.key
                ? 'border-sentry-violet text-sentry-violet'
                : 'border-transparent text-sentry-on-dark-muted hover:text-white'
            }`}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'pending' && <RequestsList requests={pendingRequests || []} type="pending" />}
      {activeTab === 'resolved' && <RequestsList requests={resolvedRequests || []} type="resolved" />}
      {activeTab === 'config' && <WorkflowsConfig workflows={workflows || []} isLoading={wfLoading} />}
    </div>
  )
}

function RequestsList({ requests, type }: { requests: any[]; type: string }) {
  const approve = useApproveRequest()
  const reject = useRejectRequest()
  const [rejectionReason, setRejectionReason] = useState('')
  const [rejectingId, setRejectingId] = useState<string | null>(null)

  const filtered = type === 'pending' ? requests.filter((r) => r.status === 'pending') : requests

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-sentry-hairline-violet">
              <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Tipo</th>
              <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Solicitante</th>
              <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Monto</th>
              <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Descripción</th>
              <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Estado</th>
              <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Fecha</th>
              <th className="text-right text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-12">
                  <div className="flex flex-col items-center gap-3">
                    <ShieldCheck className="h-10 w-10 text-sentry-on-dark-muted/40" />
                    <p className="text-sm text-sentry-on-dark-muted">Sin solicitudes {type === 'pending' ? 'pendientes' : ''}</p>
                  </div>
                </td>
              </tr>
            ) : (
              filtered.map((req) => (
                <tr key={req.id} className="table-row-dark">
                  <td className="px-4 py-3 text-sm text-white capitalize">{req.requestType.replace('_', ' ')}</td>
                  <td className="px-4 py-3 text-sm text-sentry-on-dark-muted">
                    {req.requester?.firstName} {req.requester?.lastName}
                  </td>
                  <td className="px-4 py-3 text-sm text-white">
                    {req.requestedAmount ? `$${Number(req.requestedAmount).toLocaleString()}` : '—'}
                  </td>
                  <td className="px-4 py-3 text-sm text-sentry-on-dark-muted max-w-xs truncate">{req.description || '—'}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`pill-dark ${
                        req.status === 'pending'
                          ? 'text-sentry-violet'
                          : req.status === 'approved'
                          ? 'text-sentry-lime'
                          : req.status === 'rejected'
                          ? 'text-sentry-pink'
                          : 'text-sentry-on-dark-muted'
                      }`}
                    >
                      {req.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-sentry-on-dark-muted">
                    {new Date(req.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {req.status === 'pending' && (
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => approve.mutate({ id: req.id })}
                          disabled={approve.isPending}
                          className="p-1.5 rounded-md bg-sentry-lime/10 text-sentry-lime hover:bg-sentry-lime/20 transition-colors"
                          title="Aprobar"
                        >
                          <CheckCircle className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => setRejectingId(req.id)}
                          className="p-1.5 rounded-md bg-sentry-pink/10 text-sentry-pink hover:bg-sentry-pink/20 transition-colors"
                          title="Rechazar"
                        >
                          <XCircle className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                    {req.status === 'approved' && req.approver && (
                      <span className="text-xs text-sentry-lime">
                        por {req.approver.firstName} {req.approver.lastName}
                      </span>
                    )}
                    {req.status === 'rejected' && req.rejectionReason && (
                      <span className="text-xs text-sentry-pink" title={req.rejectionReason}>
                        Rechazado
                      </span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Rejection modal */}
      {rejectingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="card w-full max-w-md p-6 space-y-4">
            <div className="flex items-center gap-2 text-sentry-pink">
              <AlertTriangle className="h-5 w-5" />
              <h3 className="text-h-sm font-display text-white">Rechazar Solicitud</h3>
            </div>
            <p className="text-sm text-sentry-on-dark-muted">Indica el motivo del rechazo. La orden volverá a estado borrador.</p>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Motivo del rechazo..."
              className="input w-full h-24"
            />
            <div className="flex justify-end gap-3">
              <button onClick={() => { setRejectingId(null); setRejectionReason('') }} className="btn-secondary">
                Cancelar
              </button>
              <button
                onClick={() => {
                  if (rejectionReason.trim()) {
                    reject.mutate({ id: rejectingId, reason: rejectionReason })
                    setRejectingId(null)
                    setRejectionReason('')
                  }
                }}
                disabled={!rejectionReason.trim() || reject.isPending}
                className="btn-danger"
              >
                {reject.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Rechazar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function WorkflowsConfig({ workflows, isLoading }: { workflows: any[]; isLoading: boolean }) {
  const create = useCreateWorkflow()
  const update = useUpdateWorkflow()
  const del = useDeleteWorkflow()
  const [editing, setEditing] = useState<string | null>(null)
  const [form, setForm] = useState({
    name: '',
    description: '',
    trigger: 'amount_threshold',
    amountThreshold: '',
    discountThreshold: '',
    requiredRole: 'service_advisor',
    requiredApprovalCount: 1,
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-sentry-violet" />
      </div>
    )
  }

  const handleSave = (id?: string) => {
    const data = {
      ...form,
      amountThreshold: form.amountThreshold ? Number(form.amountThreshold) : undefined,
      discountThreshold: form.discountThreshold ? Number(form.discountThreshold) : undefined,
      requiredApprovalCount: Number(form.requiredApprovalCount),
    }
    if (id) {
      update.mutate({ id, data })
    } else {
      create.mutate(data)
    }
    setEditing(null)
    setForm({ name: '', description: '', trigger: 'amount_threshold', amountThreshold: '', discountThreshold: '', requiredRole: 'service_advisor', requiredApprovalCount: 1 })
  }

  return (
    <div className="space-y-6">
      <div className="card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-h-sm font-display text-white">Nuevo Workflow</h3>
          <button onClick={() => handleSave()} className="btn-primary flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Crear
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Nombre</label>
            <input className="input w-full" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ej: Presupuestos > $500" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Trigger</label>
            <select className="input w-full" value={form.trigger} onChange={(e) => setForm({ ...form, trigger: e.target.value })}>
              <option value="amount_threshold">Umbral de Monto</option>
              <option value="discount_threshold">Umbral de Descuento</option>
              <option value="status_change">Cambio de Estado</option>
              <option value="part_addition">Agregar Parte</option>
              <option value="labor_change">Cambio Labor</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Monto Umbral ($)</label>
            <input className="input w-full" type="number" value={form.amountThreshold} onChange={(e) => setForm({ ...form, amountThreshold: e.target.value })} placeholder="500" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">% Descuento Umbral</label>
            <input className="input w-full" type="number" value={form.discountThreshold} onChange={(e) => setForm({ ...form, discountThreshold: e.target.value })} placeholder="10" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Rol Requerido</label>
            <select className="input w-full" value={form.requiredRole} onChange={(e) => setForm({ ...form, requiredRole: e.target.value })}>
              <option value="service_advisor">Service Advisor</option>
              <option value="admin">Admin</option>
              <option value="owner">Owner</option>
              <option value="mechanic">Mecánico</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Aprobaciones Requeridas</label>
            <input className="input w-full" type="number" min={1} value={form.requiredApprovalCount} onChange={(e) => setForm({ ...form, requiredApprovalCount: Number(e.target.value) })} />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Descripción</label>
            <input className="input w-full" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Descripción opcional..." />
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-h-sm font-display text-white">Workflows Activos</h3>
        {workflows.map((wf) => (
          <div key={wf.id} className="card p-4">
            {editing === wf.id ? (
              <div className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                  <select className="input" value={form.trigger} onChange={(e) => setForm({ ...form, trigger: e.target.value })}>
                    <option value="amount_threshold">Monto</option>
                    <option value="discount_threshold">Descuento</option>
                    <option value="status_change">Estado</option>
                  </select>
                </div>
                <div className="flex justify-end gap-2">
                  <button onClick={() => { setEditing(null); setForm({ name: '', description: '', trigger: 'amount_threshold', amountThreshold: '', discountThreshold: '', requiredRole: 'service_advisor', requiredApprovalCount: 1 }) }} className="btn-secondary text-sm">
                    Cancelar
                  </button>
                  <button onClick={() => handleSave(wf.id)} className="btn-primary text-sm flex items-center gap-1">
                    <Save className="h-3.5 w-3.5" /> Guardar
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-white">{wf.name}</span>
                    <span className={`pill-dark text-xs ${wf.isActive ? 'text-sentry-lime' : 'text-sentry-on-dark-muted'}`}>
                      {wf.isActive ? 'Activo' : 'Inactivo'}
                    </span>
                  </div>
                  <p className="text-xs text-sentry-on-dark-muted">
                    {wf.trigger.replace('_', ' ')} · {wf.amountThreshold ? `$${wf.amountThreshold}` : ''}
                    {wf.discountThreshold ? `${wf.discountThreshold}%` : ''} · Rol: {wf.requiredRole}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setEditing(wf.id)
                      setForm({
                        name: wf.name,
                        description: wf.description || '',
                        trigger: wf.trigger,
                        amountThreshold: wf.amountThreshold || '',
                        discountThreshold: wf.discountThreshold || '',
                        requiredRole: wf.requiredRole,
                        requiredApprovalCount: wf.requiredApprovalCount,
                      })
                    }}
                    className="p-1.5 rounded-md text-sentry-on-dark-muted hover:text-white hover:bg-white/5 transition-colors"
                  >
                    <Settings className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => del.mutate(wf.id)}
                    className="p-1.5 rounded-md text-sentry-on-dark-muted hover:text-sentry-pink hover:bg-sentry-pink/10 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <ChevronRight className="h-4 w-4 text-sentry-on-dark-muted/40" />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
