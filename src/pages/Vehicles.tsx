import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../utils/api'
import { useDebounce } from '../hooks/useDebounce'
import { Pagination } from '../components/Pagination'
import { Plus, Search, Car, User, Gauge } from 'lucide-react'

export function VehiclesPage() {
  const [search, setSearch] = useState('')
  const [offset, setOffset] = useState(0)
  const [limit, setLimit] = useState(20)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [selectedVehicle, setSelectedVehicle] = useState<any>(null)
  const queryClient = useQueryClient()

  const debouncedSearch = useDebounce(search, 400)

  const { data, isLoading } = useQuery({
    queryKey: ['vehicles', debouncedSearch, offset, limit],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (debouncedSearch) params.append('q', debouncedSearch)
      params.append('offset', String(offset))
      params.append('limit', String(limit))
      const response = await api.get(`/search/vehicles?${params.toString()}`)
      return response.data
    },
  })

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await api.post('/vehicles', data)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vehicles'] })
      setShowCreateModal(false)
    },
  })

  const vehicles = data?.data || []
  const meta = data?.meta || { total: 0, limit, offset }

  const statusLabels: Record<string, { label: string; className: string }> = {
    active: { label: 'Activo', className: 'badge-completed' },
    in_shop: { label: 'En Taller', className: 'badge-pending' },
    sold: { label: 'Vendido', className: 'badge-cancelled' },
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-h-md font-display text-white">Vehículos</h1>
          <p className="text-sm text-sentry-on-dark-muted mt-1">Gestiona los vehículos de tus clientes</p>
        </div>
        <button onClick={() => setShowCreateModal(true)} className="btn-primary">
          <Plus className="h-4 w-4 mr-2" />Nuevo Vehículo
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-sentry-on-dark-muted" />
        <input type="text" placeholder="Buscar por marca, modelo, placa o VIN..." value={search} onChange={(e) => { setSearch(e.target.value); setOffset(0); }} className="input-field pl-10" />
      </div>

      {isLoading ? (
        <div className="animate-pulse space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-sentry-on-dark-faint rounded" />
          ))}
        </div>
      ) : vehicles.length === 0 ? (
        <div className="text-center py-12 card">
          <Car className="mx-auto h-12 w-12 text-sentry-on-dark-muted" />
          <h3 className="mt-2 text-sm font-medium text-white">No hay vehículos</h3>
          <p className="mt-1 text-sm text-sentry-on-dark-muted">Comienza agregando un nuevo vehículo.</p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-sentry-hairline-violet">
                  <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Vehículo</th>
                  <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Propietario</th>
                  <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Placa/VIN</th>
                  <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Kilometraje</th>
                  <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Estado</th>
                </tr>
              </thead>
              <tbody>
                {vehicles.map((vehicle: any) => (
                  <tr
                    key={vehicle.id}
                    onClick={() => setSelectedVehicle(vehicle)}
                    className="table-row-dark cursor-pointer"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center">
                        <div className="h-10 w-10 rounded-full bg-sentry-violet-deep flex items-center justify-center">
                          <Car className="h-5 w-5 text-sentry-on-dark-muted" />
                        </div>
                        <div className="ml-3">
                          <div className="text-sm font-medium text-white">
                            {vehicle.make} {vehicle.model} {vehicle.year}
                          </div>
                          <div className="text-xs text-sentry-on-dark-muted">
                            {vehicle.color || '—'} — {vehicle.engineType || '—'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-sentry-on-dark-muted">
                      <div className="flex items-center">
                        <User className="h-4 w-4 mr-1 text-sentry-on-dark-muted" />
                        {vehicle.customer?.firstName} {vehicle.customer?.lastName}
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-sentry-on-dark-muted">
                      {vehicle.licensePlate && <div>Placa: {vehicle.licensePlate}</div>}
                      {vehicle.vin && <div className="text-xs">VIN: {vehicle.vin.slice(0, 8)}...</div>}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-sentry-on-dark-muted">
                      <div className="flex items-center">
                        <Gauge className="h-4 w-4 mr-1 text-sentry-on-dark-muted" />
                        {vehicle.currentMileage?.toLocaleString() || vehicle.mileage?.toLocaleString() || '-'} km
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={statusLabels[vehicle.status]?.className || 'pill-dark'}>
                        {statusLabels[vehicle.status]?.label || vehicle.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination total={meta.total} limit={limit} offset={offset} onPageChange={setOffset} onLimitChange={setLimit} />
        </div>
      )}

      {showCreateModal && (
        <CreateVehicleModal
          onClose={() => setShowCreateModal(false)}
          onSubmit={createMutation.mutate}
          isLoading={createMutation.isPending}
        />
      )}

      {selectedVehicle && (
        <VehicleDetailModal
          vehicle={selectedVehicle}
          onClose={() => setSelectedVehicle(null)}
        />
      )}
    </div>
  )
}

function CreateVehicleModal({ onClose, onSubmit, isLoading }: any) {
  const [form, setForm] = useState({
    customerId: '', make: '', model: '', year: new Date().getFullYear(), vin: '', licensePlate: '',
    color: '', engineType: '', transmission: '', mileage: 0, notes: '',
  })

  const { data: customers } = useQuery({
    queryKey: ['customers-list'],
    queryFn: async () => {
      const response = await api.get('/customers')
      return response.data
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(form)
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      <div className="card max-w-lg w-full max-h-[90vh] overflow-y-auto p-6">
        <h2 className="text-h-sm font-display text-white mb-4">Nuevo Vehículo</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Propietario *</label>
            <select required value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })} className="input-field">
              <option value="">Seleccionar cliente</option>
              {customers?.data?.map((c: any) => (
                <option key={c.id} value={c.id}>{c.firstName} {c.lastName} — {c.phone}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Marca *</label>
              <input required value={form.make} onChange={(e) => setForm({ ...form, make: e.target.value })} className="input-field" placeholder="Ej: Toyota" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Modelo *</label>
              <input required value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} className="input-field" placeholder="Ej: Corolla" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Año *</label>
              <input type="number" required value={form.year} onChange={(e) => setForm({ ...form, year: parseInt(e.target.value) })} className="input-field" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Color</label>
              <input value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Kilometraje</label>
              <input type="number" value={form.mileage} onChange={(e) => setForm({ ...form, mileage: parseInt(e.target.value) || 0 })} className="input-field" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Placa</label>
              <input value={form.licensePlate} onChange={(e) => setForm({ ...form, licensePlate: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">VIN</label>
              <input value={form.vin} maxLength={17} onChange={(e) => setForm({ ...form, vin: e.target.value.toUpperCase() })} className="input-field" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Motor</label>
              <input value={form.engineType} onChange={(e) => setForm({ ...form, engineType: e.target.value })} className="input-field" placeholder="Ej: 1.8L 4-cilindros" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Transmisión</label>
              <select value={form.transmission} onChange={(e) => setForm({ ...form, transmission: e.target.value })} className="input-field">
                <option value="">Seleccionar</option>
                <option value="manual">Manual</option>
                <option value="automatic">Automática</option>
                <option value="cvt">CVT</option>
                <option value="semi-automatic">Semi-automática</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Notas</label>
            <textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="input-field" />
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

function VehicleDetailModal({ vehicle, onClose }: any) {
  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      <div className="card max-w-lg w-full max-h-[90vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-h-sm font-display text-white">
            {vehicle.make} {vehicle.model} {vehicle.year}
          </h2>
          <button onClick={onClose} className="p-2 rounded hover:bg-sentry-violet-deep text-sentry-on-dark-muted">✕</button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-3">
            <div>
              <span className="text-xs text-sentry-on-dark-muted">Marca</span>
              <p className="text-sm font-medium text-white">{vehicle.make}</p>
            </div>
            <div>
              <span className="text-xs text-sentry-on-dark-muted">Modelo</span>
              <p className="text-sm font-medium text-white">{vehicle.model}</p>
            </div>
            <div>
              <span className="text-xs text-sentry-on-dark-muted">Año</span>
              <p className="text-sm font-medium text-white">{vehicle.year}</p>
            </div>
            <div>
              <span className="text-xs text-sentry-on-dark-muted">Color</span>
              <p className="text-sm font-medium text-white">{vehicle.color || '-'}</p>
            </div>
          </div>
          <div className="space-y-3">
            <div>
              <span className="text-xs text-sentry-on-dark-muted">Placa</span>
              <p className="text-sm font-medium text-white">{vehicle.licensePlate || '-'}</p>
            </div>
            <div>
              <span className="text-xs text-sentry-on-dark-muted">VIN</span>
              <p className="text-sm font-medium text-white font-mono">{vehicle.vin || '-'}</p>
            </div>
            <div>
              <span className="text-xs text-sentry-on-dark-muted">Kilometraje</span>
              <p className="text-sm font-medium text-white">{vehicle.currentMileage?.toLocaleString() || vehicle.mileage?.toLocaleString() || '-'} km</p>
            </div>
            <div>
              <span className="text-xs text-sentry-on-dark-muted">Propietario</span>
              <p className="text-sm font-medium text-white">
                <User className="inline h-3 w-3 mr-1" />
                {vehicle.customer?.firstName} {vehicle.customer?.lastName}
              </p>
            </div>
          </div>
        </div>

        {vehicle.notes && (
          <div className="mt-4 card p-3">
            <span className="text-xs text-sentry-on-dark-muted">Notas</span>
            <p className="text-sm text-white mt-1">{vehicle.notes}</p>
          </div>
        )}
      </div>
    </div>
  )
}
