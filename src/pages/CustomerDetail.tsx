import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { api } from '../utils/api'
import { ArrowLeft, Car, Phone, Mail, FileText, Wrench } from 'lucide-react'

export function CustomerDetailPage() {
  const { id } = useParams()
  const [activeTab, setActiveTab] = useState('vehicles')

  const { data: customer, isLoading } = useQuery({
    queryKey: ['customer', id],
    queryFn: async () => {
      const res = await api.get(`/customers/${id}`)
      return res.data
    },
  })

  const { data: vehicles } = useQuery({
    queryKey: ['customer-vehicles', id],
    queryFn: async () => {
      const res = await api.get(`/vehicles?customerId=${id}`)
      return res.data
    },
  })

  const { data: workOrders } = useQuery({
    queryKey: ['customer-work-orders', id],
    queryFn: async () => {
      const res = await api.get(`/work-orders?customerId=${id}`)
      return res.data
    },
  })

  if (isLoading) {
    return <div className="text-center py-8 text-sentry-on-dark-muted">Cargando...</div>
  }

  if (!customer) {
    return <div className="text-center py-8 text-sentry-on-dark-muted">Cliente no encontrado</div>
  }

  const tabs = [
    { id: 'vehicles', label: 'Vehículos', icon: Car },
    { id: 'orders', label: 'Órdenes', icon: Wrench },
    { id: 'info', label: 'Info', icon: FileText },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/customers" className="p-2 rounded hover:bg-sentry-violet-deep text-sentry-on-dark-muted">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-h-md font-display text-white">{customer.firstName} {customer.lastName}</h1>
          <div className="flex items-center gap-4 text-sm text-sentry-on-dark-muted mt-1">
            <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{customer.phone || '—'}</span>
            <span className="flex items-center gap-1"><Mail className="h-3 w-3" />{customer.email || '—'}</span>
          </div>
        </div>
      </div>

      <div className="flex gap-1 border-b border-sentry-hairline-violet pb-1">
        {tabs.map((tab) => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === tab.id ? 'bg-sentry-violet-deep text-white' : 'text-sentry-on-dark-muted hover:text-white'}`}>
            <tab.icon className="h-4 w-4 inline mr-1" />{tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'vehicles' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(vehicles?.data || []).map((v: any) => (
            <div key={v.id} className="card p-4">
              <div className="flex items-center gap-2 mb-2">
                <Car className="h-5 w-5 text-sentry-violet" />
                <span className="text-sm font-bold text-white">{v.make} {v.model}</span>
              </div>
              <div className="text-xs text-sentry-on-dark-muted">Año: {v.year || '—'}</div>
              <div className="text-xs text-sentry-on-dark-muted">Placa: {v.licensePlate || '—'}</div>
              <div className="text-xs text-sentry-on-dark-muted">VIN: {v.vin || '—'}</div>
              <div className="text-xs text-sentry-on-dark-muted">Color: {v.color || '—'}</div>
            </div>
          ))}
          {(vehicles?.data || []).length === 0 && <div className="text-sentry-on-dark-muted col-span-full text-center py-8">Sin vehículos registrados</div>}
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-sentry-hairline-violet">
                  <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Número</th>
                  <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Título</th>
                  <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Estado</th>
                  <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Total</th>
                </tr>
              </thead>
              <tbody>
                {(workOrders?.data || []).map((wo: any) => (
                  <tr key={wo.id} className="table-row-dark">
                    <td className="px-4 py-3 text-sm text-white">{wo.woNumber}</td>
                    <td className="px-4 py-3 text-sm text-white">{wo.title}</td>
                    <td className="px-4 py-3 text-sm text-sentry-on-dark-muted">{wo.status}</td>
                    <td className="px-4 py-3 text-sm text-white font-medium">${wo.total}</td>
                  </tr>
                ))}
                {(workOrders?.data || []).length === 0 && <tr><td colSpan={4} className="text-center py-8 text-sentry-on-dark-muted">Sin órdenes</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'info' && (
        <div className="card p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-sentry-on-dark-muted uppercase">Nombre</div>
              <div className="text-sm text-white">{customer.firstName} {customer.lastName}</div>
            </div>
            <div>
              <div className="text-xs text-sentry-on-dark-muted uppercase">Teléfono</div>
              <div className="text-sm text-white">{customer.phone || '—'}</div>
            </div>
            <div>
              <div className="text-xs text-sentry-on-dark-muted uppercase">Email</div>
              <div className="text-sm text-white">{customer.email || '—'}</div>
            </div>
            <div>
              <div className="text-xs text-sentry-on-dark-muted uppercase">Dirección</div>
              <div className="text-sm text-white">{customer.address || '—'}</div>
            </div>
            <div>
              <div className="text-xs text-sentry-on-dark-muted uppercase">Notas</div>
              <div className="text-sm text-white">{customer.notes || '—'}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
