import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { api } from '../utils/api'
import { useDebounce } from '../hooks/useDebounce'
import { Pagination } from '../components/Pagination'
import { Plus, Search, Phone, Mail, User, MessageCircle, Download } from 'lucide-react'

export function CustomersPage() {
  const [search, setSearch] = useState('')
  const [offset, setOffset] = useState(0)
  const [limit, setLimit] = useState(20)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const queryClient = useQueryClient()

  const debouncedSearch = useDebounce(search, 400)

  const { data, isLoading } = useQuery({
    queryKey: ['customers', debouncedSearch, offset, limit],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (debouncedSearch) params.append('q', debouncedSearch)
      params.append('offset', String(offset))
      params.append('limit', String(limit))
      const response = await api.get(`/search/customers?${params.toString()}`)
      return response.data
    },
  })

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await api.post('/customers', data)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] })
      setShowCreateModal(false)
    },
  })

  const customers = data?.data || []
  const meta = data?.meta || { total: 0, limit, offset }

  const handleExport = () => {
    window.open(`${import.meta.env.VITE_API_URL || 'http://localhost:4000/api'}/export/customers`, '_blank')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-h-md font-display text-white">Clientes</h1>
          <p className="text-sm text-sentry-on-dark-muted mt-1">Gestiona tus clientes y sus vehículos</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleExport} className="btn-ghost">
            <Download className="h-4 w-4 mr-2" />Exportar CSV
          </button>
          <button onClick={() => setShowCreateModal(true)} className="btn-primary">
            <Plus className="h-4 w-4 mr-2" />Nuevo Cliente
          </button>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-sentry-on-dark-muted" />
        <input type="text" placeholder="Buscar por nombre o teléfono..." value={search} onChange={(e) => { setSearch(e.target.value); setOffset(0); }} className="input-field pl-10" />
      </div>

      {isLoading ? (
        <div className="animate-pulse space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 bg-sentry-on-dark-faint rounded" />
          ))}
        </div>
      ) : customers.length === 0 ? (
        <div className="text-center py-12 card">
          <User className="mx-auto h-12 w-12 text-sentry-on-dark-muted" />
          <h3 className="mt-2 text-sm font-medium text-white">No hay clientes</h3>
          <p className="mt-1 text-sm text-sentry-on-dark-muted">Comienza agregando un nuevo cliente.</p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
            {customers.map((customer: any) => (
              <Link
                key={customer.id}
                to={`/customers/${customer.id}`}
                className="card p-6 hover:bg-sentry-violet-deep/20 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center">
                    <div className="h-10 w-10 rounded-full bg-sentry-violet-deep flex items-center justify-center">
                      <span className="text-sentry-lime font-semibold text-sm">
                        {customer.firstName[0]}{customer.lastName[0]}
                      </span>
                    </div>
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-white">
                        {customer.firstName} {customer.lastName}
                      </h3>
                      <p className="text-xs text-sentry-on-dark-muted">{customer.vehicles?.length || 0} vehículos</p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  <div className="flex items-center text-sm text-sentry-on-dark-muted">
                    <Phone className="h-4 w-4 mr-2" />
                    {customer.phone}
                  </div>
                  {customer.email && (
                    <div className="flex items-center text-sm text-sentry-on-dark-muted">
                      <Mail className="h-4 w-4 mr-2" />
                      {customer.email}
                    </div>
                  )}
                  {customer.whatsappNumber && (
                    <div className="flex items-center text-sm text-sentry-lime">
                      <MessageCircle className="h-4 w-4 mr-2" />
                      WhatsApp: {customer.whatsappNumber}
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-4 border-t border-sentry-hairline-violet flex items-center justify-between">
                  <span className="text-xs text-sentry-on-dark-muted">
                    Total: ${parseFloat(customer.totalSpent || '0').toFixed(2)}
                  </span>
                  <span className="text-xs text-sentry-violet font-medium">
                    {customer.loyaltyPoints} pts
                  </span>
                </div>
              </Link>
            ))}
          </div>
          <Pagination total={meta.total} limit={limit} offset={offset} onPageChange={setOffset} onLimitChange={setLimit} />
        </div>
      )}

      {showCreateModal && (
        <CreateCustomerModal
          onClose={() => setShowCreateModal(false)}
          onSubmit={createMutation.mutate}
          isLoading={createMutation.isPending}
        />
      )}
    </div>
  )
}

function CreateCustomerModal({ onClose, onSubmit, isLoading }: any) {
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', phone: '', whatsappNumber: '', address: '', notes: '',
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(form)
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      <div className="card max-w-lg w-full max-h-[90vh] overflow-y-auto p-6">
        <h2 className="text-h-sm font-display text-white mb-4">Nuevo Cliente</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Nombre *</label>
              <input required value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Apellido *</label>
              <input required value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} className="input-field" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Teléfono *</label>
            <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">WhatsApp</label>
            <input value={form.whatsappNumber} onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Email</label>
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Dirección</label>
            <textarea rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="input-field" />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={onClose} className="btn-ghost">Cancelar</button>
            <button type="submit" disabled={isLoading} className="btn-primary">{isLoading ? 'Guardando...' : 'Guardar'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}
