import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../utils/api'
import { FileText, CheckCircle, Send, Trash2, Search, Plus, X, Eye, CreditCard, Clock, DollarSign, Loader2, Printer } from 'lucide-react'

interface Invoice {
  id: string
  invoiceNumber: string
  status: string
  total: string
  subtotal: string
  taxAmount: string
  discountAmount: string
  amountPaid: string
  dueDate: string | null
  paidAt: string | null
  paymentMethod: string | null
  notes: string | null
  terms: string | null
  sentAt: string | null
  createdAt: string
  customer: { id: string; firstName: string; lastName: string; email: string | null; phone: string } | null
  workOrder: { id: string; woNumber: string; title: string } | null
  items?: { id: string; description: string; quantity: string; unitPrice: string; totalPrice: string; taxPercent: string }[]
}

const statusLabels: Record<string, { label: string; className: string }> = {
  draft: { label: 'Borrador', className: 'badge-pending' },
  sent: { label: 'Enviada', className: 'badge-in-progress' },
  paid: { label: 'Pagada', className: 'badge-completed' },
  overdue: { label: 'Vencida', className: 'badge-cancelled' },
  cancelled: { label: 'Cancelada', className: 'badge-cancelled' },
}

export function InvoicesPage() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [detailInvoice, setDetailInvoice] = useState<Invoice | null>(null)
  const [createForm, setCreateForm] = useState({ workOrderId: '', dueDays: 15, notes: '' })
  const [payForm, setPayForm] = useState({ paymentMethod: 'cash', amount: '' })
  const [showPayModal, setShowPayModal] = useState(false)
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['invoices', statusFilter],
    queryFn: async () => {
      const res = await api.get(`/invoices?status=${statusFilter}`)
      return res.data
    },
  })

  const { data: workOrdersData } = useQuery({
    queryKey: ['work-orders-for-invoice'],
    queryFn: async () => {
      const res = await api.get('/work-orders?status=completed')
      return res.data
    },
    enabled: showCreate,
  })

  const { data: detailData } = useQuery({
    queryKey: ['invoice-detail', detailInvoice?.id],
    queryFn: async () => {
      const res = await api.get(`/invoices/${detailInvoice?.id}`)
      return res.data
    },
    enabled: !!detailInvoice?.id,
  })

  const createMutation = useMutation({
    mutationFn: async (body: any) => {
      const res = await api.post('/invoices', body)
      return res.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] })
      setShowCreate(false)
      setCreateForm({ workOrderId: '', dueDays: 15, notes: '' })
    },
  })

  const payMutation = useMutation({
    mutationFn: async ({ id, paymentMethod }: { id: string; paymentMethod: string }) => {
      const res = await api.patch(`/invoices/${id}/pay`, { paymentMethod })
      return res.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] })
      queryClient.invalidateQueries({ queryKey: ['invoice-detail'] })
      setShowPayModal(false)
    },
  })

  const sendMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await api.post(`/invoices/${id}/send`)
      return res.data
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['invoices'] }),
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/invoices/${id}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] })
      setDetailInvoice(null)
    },
  })

  const invoicesList: Invoice[] = data?.invoices || []
  const filtered = invoicesList.filter((inv) =>
    inv.invoiceNumber.toLowerCase().includes(search.toLowerCase()) ||
    inv.customer?.firstName?.toLowerCase().includes(search.toLowerCase()) ||
    inv.customer?.lastName?.toLowerCase().includes(search.toLowerCase())
  )

  const totalOutstanding = invoicesList
    .filter((i) => i.status === 'sent' || i.status === 'overdue')
    .reduce((sum, i) => sum + Number(i.total) - Number(i.amountPaid || 0), 0)

  const totalPaid = invoicesList
    .filter((i) => i.status === 'paid')
    .reduce((sum, i) => sum + Number(i.total), 0)

  const fullInvoice = detailData?.invoice || detailInvoice

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-h-md font-display text-white">Facturas</h1>
          <p className="text-sm text-sentry-on-dark-muted mt-1">Gestiona facturación del taller</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary">
          <Plus className="h-4 w-4 mr-2" />Nueva Factura
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card p-4">
          <div className="flex items-center gap-2 mb-1">
            <DollarSign className="h-4 w-4 text-sentry-lime" />
          </div>
          <div className="text-2xl font-bold text-white">${invoicesList.reduce((s, i) => s + Number(i.total), 0).toFixed(2)}</div>
          <div className="text-xs text-sentry-on-dark-muted uppercase tracking-button">Total Facturado</div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-2 mb-1">
            <Clock className="h-4 w-4 text-sentry-pink" />
          </div>
          <div className="text-2xl font-bold text-sentry-pink">${totalOutstanding.toFixed(2)}</div>
          <div className="text-xs text-sentry-on-dark-muted uppercase tracking-button">Por Cobrar</div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-2 mb-1">
            <CheckCircle className="h-4 w-4 text-sentry-lime" />
          </div>
          <div className="text-2xl font-bold text-sentry-lime">${totalPaid.toFixed(2)}</div>
          <div className="text-xs text-sentry-on-dark-muted uppercase tracking-button">Cobrado</div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-2 mb-1">
            <FileText className="h-4 w-4 text-sentry-violet" />
          </div>
          <div className="text-2xl font-bold text-sentry-violet">{invoicesList.filter((i) => i.status === 'paid').length}</div>
          <div className="text-xs text-sentry-on-dark-muted uppercase tracking-button">Pagadas</div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="relative flex-1 max-w-md w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-sentry-on-dark-muted" />
          <input type="text" placeholder="Buscar facturas..." value={search} onChange={(e) => setSearch(e.target.value)} className="input-field pl-10" />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field">
          <option value="">Todos</option>
          <option value="draft">Borradores</option>
          <option value="sent">Enviadas</option>
          <option value="paid">Pagadas</option>
          <option value="overdue">Vencidas</option>
        </select>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-sentry-hairline-violet">
                <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Número</th>
                <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Cliente</th>
                <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Total</th>
                <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Estado</th>
                <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Vencimiento</th>
                <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="text-center py-12">
                    <div className="flex flex-col items-center gap-3">
                      <Loader2 className="h-6 w-6 animate-spin text-sentry-violet" />
                      <span className="text-sm text-sentry-on-dark-muted">Cargando facturas...</span>
                    </div>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12">
                    <div className="flex flex-col items-center gap-3">
                      <FileText className="h-10 w-10 text-sentry-on-dark-muted/40" />
                      <p className="text-sm text-sentry-on-dark-muted">No hay facturas</p>
                      <button onClick={() => setShowCreate(true)} className="text-sm text-sentry-lime hover:underline">Crear factura</button>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((inv) => (
                  <tr key={inv.id} className="table-row-dark cursor-pointer" onClick={() => setDetailInvoice(inv)}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-sentry-on-dark-muted" />
                        <span className="text-sm font-medium text-white">{inv.invoiceNumber}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-white">{inv.customer?.firstName} {inv.customer?.lastName}</td>
                    <td className="px-4 py-3 text-sm text-white font-medium">${inv.total}</td>
                    <td className="px-4 py-3">
                      <span className={statusLabels[inv.status]?.className || 'pill-dark'}>
                        {statusLabels[inv.status]?.label || inv.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-sentry-on-dark-muted">
                      {inv.dueDate ? new Date(inv.dueDate).toLocaleDateString('es-MX') : '-'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        <button onClick={() => setDetailInvoice(inv)} className="p-1.5 rounded hover:bg-sentry-violet-deep text-sentry-violet" title="Ver detalle">
                          <Eye className="h-4 w-4" />
                        </button>
                        {inv.status === 'draft' && (
                          <button onClick={() => sendMutation.mutate(inv.id)} className="p-1.5 rounded hover:bg-sentry-violet-deep text-sentry-lime" title="Enviar">
                            <Send className="h-4 w-4" />
                          </button>
                        )}
                        {(inv.status === 'sent' || inv.status === 'overdue') && (
                          <button onClick={() => { setDetailInvoice(inv); setShowPayModal(true) }} className="p-1.5 rounded hover:bg-sentry-violet-deep text-sentry-lime" title="Registrar pago">
                            <CreditCard className="h-4 w-4" />
                          </button>
                        )}
                        <button onClick={() => deleteMutation.mutate(inv.id)} className="p-1.5 rounded hover:bg-sentry-violet-deep text-sentry-pink" title="Eliminar">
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
      </div>

      {/* Detail Modal */}
      {detailInvoice && fullInvoice && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="card max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-h-sm font-display text-white">Factura {fullInvoice.invoiceNumber}</h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="btn-ghost p-2"
                  title="Imprimir / PDF"
                >
                  <Printer className="h-4 w-4" />
                </button>
                <button onClick={() => setDetailInvoice(null)} className="p-1 rounded hover:bg-sentry-violet-deep text-sentry-on-dark-muted">
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="space-y-6">
              {/* Header info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-xs text-sentry-on-dark-muted uppercase tracking-button">Cliente</div>
                  <div className="text-sm text-white font-medium">{fullInvoice.customer?.firstName} {fullInvoice.customer?.lastName}</div>
                  <div className="text-xs text-sentry-on-dark-muted">{fullInvoice.customer?.email}</div>
                  <div className="text-xs text-sentry-on-dark-muted">{fullInvoice.customer?.phone}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-sentry-on-dark-muted uppercase tracking-button">Estado</div>
                  <span className={statusLabels[fullInvoice.status]?.className || 'pill-dark'}>
                    {statusLabels[fullInvoice.status]?.label || fullInvoice.status}
                  </span>
                  {fullInvoice.paidAt && (
                    <div className="text-xs text-sentry-lime mt-1">Pagada el {new Date(fullInvoice.paidAt).toLocaleDateString('es-MX')}</div>
                  )}
                  {fullInvoice.paymentMethod && (
                    <div className="text-xs text-sentry-on-dark-muted">Método: {fullInvoice.paymentMethod}</div>
                  )}
                </div>
              </div>

              {/* Items */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-3">Conceptos</h3>
                <div className="overflow-x-auto rounded-lg border border-sentry-hairline-violet">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-sentry-hairline-violet bg-sentry-night">
                        <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-2">Descripción</th>
                        <th className="text-right text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-2">Cantidad</th>
                        <th className="text-right text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-2">Precio</th>
                        <th className="text-right text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-2">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(fullInvoice.items || []).length > 0 ? (
                        fullInvoice.items!.map((item: any) => (
                          <tr key={item.id} className="border-b border-sentry-hairline-violet/50">
                            <td className="px-4 py-2 text-sm text-white">{item.description}</td>
                            <td className="px-4 py-2 text-sm text-white text-right">{item.quantity}</td>
                            <td className="px-4 py-2 text-sm text-white text-right">${item.unitPrice}</td>
                            <td className="px-4 py-2 text-sm text-white font-medium text-right">${item.totalPrice}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={4} className="px-4 py-3 text-sm text-sentry-on-dark-muted text-center">No hay conceptos detallados</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Totals */}
              <div className="space-y-2 border-t border-sentry-hairline-violet pt-4">
                <div className="flex justify-between text-sm">
                  <span className="text-sentry-on-dark-muted">Subtotal</span>
                  <span className="text-white">${fullInvoice.subtotal}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-sentry-on-dark-muted">Impuestos</span>
                  <span className="text-white">${fullInvoice.taxAmount}</span>
                </div>
                {Number(fullInvoice.discountAmount) > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-sentry-on-dark-muted">Descuento</span>
                    <span className="text-sentry-pink">-${fullInvoice.discountAmount}</span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-bold">
                  <span className="text-white">Total</span>
                  <span className="text-sentry-lime">${fullInvoice.total}</span>
                </div>
                {Number(fullInvoice.amountPaid) > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-sentry-on-dark-muted">Pagado</span>
                    <span className="text-sentry-lime">${fullInvoice.amountPaid}</span>
                  </div>
                )}
                {Number(fullInvoice.amountPaid) > 0 && Number(fullInvoice.amountPaid) < Number(fullInvoice.total) && (
                  <div className="flex justify-between text-sm">
                    <span className="text-sentry-on-dark-muted">Pendiente</span>
                    <span className="text-sentry-pink">${(Number(fullInvoice.total) - Number(fullInvoice.amountPaid)).toFixed(2)}</span>
                  </div>
                )}
              </div>

              {/* Notes */}
              {fullInvoice.notes && (
                <div>
                  <div className="text-xs text-sentry-on-dark-muted uppercase tracking-button">Notas</div>
                  <div className="text-sm text-sentry-on-dark-muted">{fullInvoice.notes}</div>
                </div>
              )}

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-4 border-t border-sentry-hairline-violet">
                {fullInvoice.status === 'draft' && (
                  <button onClick={() => sendMutation.mutate(fullInvoice.id)} className="btn-primary">
                    <Send className="h-4 w-4 mr-2" />Enviar al Cliente
                  </button>
                )}
                {(fullInvoice.status === 'sent' || fullInvoice.status === 'overdue') && (
                  <button onClick={() => setShowPayModal(true)} className="btn-primary">
                    <CreditCard className="h-4 w-4 mr-2" />Registrar Pago
                  </button>
                )}
                <button onClick={() => setDetailInvoice(null)} className="btn-ghost">Cerrar</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="card max-w-lg w-full p-6">
            <h2 className="text-h-sm font-display text-white mb-4">Generar Factura</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Orden de Trabajo</label>
                <select value={createForm.workOrderId} onChange={(e) => setCreateForm({ ...createForm, workOrderId: e.target.value })} className="input-field">
                  <option value="">Seleccionar orden completada...</option>
                  {(workOrdersData?.workOrders || []).map((wo: any) => (
                    <option key={wo.id} value={wo.id}>{wo.woNumber} - {wo.title} (${wo.total})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Días de vencimiento</label>
                <input type="number" value={createForm.dueDays} onChange={(e) => setCreateForm({ ...createForm, dueDays: Number(e.target.value) })} className="input-field" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Notas</label>
                <textarea value={createForm.notes} onChange={(e) => setCreateForm({ ...createForm, notes: e.target.value })} className="input-field min-h-[60px]" placeholder="Notas adicionales..." />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowCreate(false)} className="btn-ghost">Cancelar</button>
              <button onClick={() => createMutation.mutate(createForm)} className="btn-primary">Generar Factura</button>
            </div>
          </div>
        </div>
      )}

      {/* Pay Modal */}
      {showPayModal && detailInvoice && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="card max-w-md w-full p-6">
            <h2 className="text-h-sm font-display text-white mb-4">Registrar Pago</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Factura</label>
                <div className="text-sm text-white font-medium">{detailInvoice.invoiceNumber}</div>
                <div className="text-xs text-sentry-on-dark-muted">Total: ${detailInvoice.total}</div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Método de Pago</label>
                <select value={payForm.paymentMethod} onChange={(e) => setPayForm({ ...payForm, paymentMethod: e.target.value })} className="input-field">
                  <option value="cash">Efectivo</option>
                  <option value="credit_card">Tarjeta de Crédito</option>
                  <option value="debit_card">Tarjeta de Débito</option>
                  <option value="transfer">Transferencia Bancaria</option>
                  <option value="check">Cheque</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowPayModal(false)} className="btn-ghost">Cancelar</button>
              <button onClick={() => payMutation.mutate({ id: detailInvoice.id, paymentMethod: payForm.paymentMethod })} className="btn-primary">
                <CheckCircle className="h-4 w-4 mr-2" />Confirmar Pago
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
