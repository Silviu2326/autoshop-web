import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../utils/api'
import { Plus, Search, Clock, User, Car, CheckCircle, XCircle, Wrench, Calendar, ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react'
import { format, addDays, isSameDay, startOfWeek, addWeeks, subWeeks } from 'date-fns'
import { es } from 'date-fns/locale'

const statusLabels: Record<string, { label: string; className: string }> = {
  scheduled: { label: 'Programada', className: 'badge-pending' },
  confirmed: { label: 'Confirmada', className: 'badge-approved' },
  in_progress: { label: 'En Progreso', className: 'badge-in-progress' },
  completed: { label: 'Completada', className: 'badge-completed' },
  cancelled: { label: 'Cancelada', className: 'badge-cancelled' },
  no_show: { label: 'No Asistió', className: 'badge-cancelled' },
}

interface Customer { id: string; firstName: string; lastName: string; phone: string }
interface Vehicle { id: string; make: string; model: string; year: number; licensePlate: string | null; customerId: string }
interface Appointment { id: string; title: string; status: string; scheduledDate: string; estimatedDuration: number; bayNumber: number | null; serviceType: string | null; notes: string | null; customer: Customer | null; vehicle: Vehicle | null }

export function AppointmentsPage() {
  const [search, setSearch] = useState('')
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [weekStart, setWeekStart] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }))
  const [showCreate, setShowCreate] = useState(false)
  const [showEdit, setShowEdit] = useState<Appointment | null>(null)
  const [createForm, setCreateForm] = useState({
    customerId: '',
    vehicleId: '',
    title: '',
    description: '',
    scheduledDate: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
    estimatedDuration: 60,
    bayNumber: 1,
    serviceType: '',
    notes: '',
  })
  const [error, setError] = useState<string | null>(null)

  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['appointments', selectedDate],
    queryFn: async () => {
      const dateStr = format(selectedDate, 'yyyy-MM-dd')
      const res = await api.get(`/appointments?date=${dateStr}`)
      return res.data
    },
  })

  const { data: customersData } = useQuery({
    queryKey: ['customers-dropdown'],
    queryFn: async () => {
      const res = await api.get('/customers?limit=200')
      return res.data
    },
  })

  const { data: vehiclesData } = useQuery({
    queryKey: ['vehicles-dropdown', createForm.customerId],
    queryFn: async () => {
      if (!createForm.customerId) return { data: [] }
      const res = await api.get(`/vehicles?customerId=${createForm.customerId}`)
      return res.data
    },
    enabled: !!createForm.customerId,
  })

  const { data: calendarData } = useQuery({
    queryKey: ['appointments-calendar', weekStart],
    queryFn: async () => {
      const from = format(weekStart, 'yyyy-MM-dd')
      const to = format(addDays(weekStart, 6), 'yyyy-MM-dd')
      const res = await api.get(`/appointments/calendar?from=${from}&to=${to}`)
      return res.data
    },
  })

  const createMutation = useMutation({
    mutationFn: async (body: any) => {
      const res = await api.post('/appointments', body)
      return res.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
      setShowCreate(false)
      setCreateForm({
        customerId: '', vehicleId: '', title: '', description: '',
        scheduledDate: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
        estimatedDuration: 60, bayNumber: 1, serviceType: '', notes: '',
      })
      setError(null)
    },
    onError: (err: any) => {
      setError(err.response?.data?.error || 'Error al crear cita')
    },
  })

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const res = await api.patch(`/appointments/${id}`, data)
      return res.data
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['appointments'] }),
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/appointments/${id}`)
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['appointments'] }),
  })

  const appointments: Appointment[] = data?.appointments || []
  const filtered = appointments.filter((a) =>
    a.title.toLowerCase().includes(search.toLowerCase()) ||
    a.customer?.firstName?.toLowerCase().includes(search.toLowerCase()) ||
    a.customer?.lastName?.toLowerCase().includes(search.toLowerCase()) ||
    a.vehicle?.make?.toLowerCase().includes(search.toLowerCase())
  )

  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
  const calendar = calendarData?.calendar || {}

  const customers: Customer[] = customersData?.data || []
  const vehicles: Vehicle[] = vehiclesData?.data || []

  const handlePrevWeek = () => setWeekStart(subWeeks(weekStart, 1))
  const handleNextWeek = () => setWeekStart(addWeeks(weekStart, 1))
  const handleToday = () => {
    const today = new Date()
    setSelectedDate(today)
    setWeekStart(startOfWeek(today, { weekStartsOn: 1 }))
  }

  const handleCustomerChange = (customerId: string) => {
    setCreateForm({ ...createForm, customerId, vehicleId: '' })
  }

  const openEditModal = (appt: Appointment) => {
    setShowEdit(appt)
    setCreateForm({
      customerId: appt.customer?.id || '',
      vehicleId: appt.vehicle?.id || '',
      title: appt.title,
      description: appt.notes || '',
      scheduledDate: format(new Date(appt.scheduledDate), "yyyy-MM-dd'T'HH:mm"),
      estimatedDuration: appt.estimatedDuration || 60,
      bayNumber: appt.bayNumber || 1,
      serviceType: appt.serviceType || '',
      notes: appt.notes || '',
    })
    setShowCreate(true)
  }

  const handleSave = () => {
    if (!createForm.customerId || !createForm.title || !createForm.scheduledDate) {
      setError('Cliente, título y fecha son obligatorios')
      return
    }
    const payload = {
      ...createForm,
      customerId: createForm.customerId,
      vehicleId: createForm.vehicleId || undefined,
      bayNumber: Number(createForm.bayNumber),
      estimatedDuration: Number(createForm.estimatedDuration),
    }
    if (showEdit) {
      updateMutation.mutate({ id: showEdit.id, data: payload })
      setShowEdit(null)
      setShowCreate(false)
    } else {
      createMutation.mutate(payload)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-h-md font-display text-white">Citas</h1>
          <p className="text-sm text-sentry-on-dark-muted mt-1">
            Gestiona las citas de tu taller
          </p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary">
          <Plus className="h-4 w-4 mr-2" />
          Nueva Cita
        </button>
      </div>

      {/* Week selector */}
      <div className="card p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <button onClick={handlePrevWeek} className="p-1.5 rounded hover:bg-sentry-violet-deep text-sentry-on-dark-muted">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-sm font-medium text-white">
              {format(weekStart, 'dd MMM', { locale: es })} - {format(addDays(weekStart, 6), 'dd MMM yyyy', { locale: es })}
            </span>
            <button onClick={handleNextWeek} className="p-1.5 rounded hover:bg-sentry-violet-deep text-sentry-on-dark-muted">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <button onClick={handleToday} className="text-xs text-sentry-lime hover:underline">Hoy</button>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {weekDays.map((date) => {
            const dateStr = format(date, 'yyyy-MM-dd')
            const hasAppts = calendar[dateStr]?.length > 0
            const isSel = isSameDay(date, selectedDate)
            const isToday = isSameDay(date, new Date())
            return (
              <button
                key={dateStr}
                onClick={() => setSelectedDate(date)}
                className={`flex flex-col items-center min-w-[70px] p-3 rounded-lg transition-colors ${
                  isSel
                    ? 'bg-sentry-violet-deep text-white ring-1 ring-sentry-violet'
                    : isToday
                    ? 'bg-sentry-surface-card text-sentry-lime border border-sentry-lime/30'
                    : 'bg-sentry-surface-card text-sentry-on-dark-muted hover:bg-sentry-on-dark-faint'
                }`}
              >
                <span className="text-xs uppercase tracking-wide">{format(date, 'EEE', { locale: es })}</span>
                <span className="text-lg font-bold">{format(date, 'd')}</span>
                {hasAppts && (
                  <span className="mt-1 h-2 w-2 rounded-full bg-sentry-lime" />
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Search */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-sentry-on-dark-muted" />
          <input
            type="text"
            placeholder="Buscar citas..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-10"
          />
        </div>
        <span className="text-sm text-sentry-on-dark-muted">
          {format(selectedDate, 'EEEE, d MMMM yyyy', { locale: es })}
        </span>
      </div>

      {/* Appointments list */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-sentry-hairline-violet">
                <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Hora</th>
                <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Cliente</th>
                <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Vehículo</th>
                <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Servicio</th>
                <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Estado</th>
                <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Duración</th>
                <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Bahía</th>
                <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="text-center py-12">
                    <div className="flex flex-col items-center gap-3">
                      <div className="animate-spin h-6 w-6 border-2 border-sentry-violet border-t-transparent rounded-full" />
                      <span className="text-sm text-sentry-on-dark-muted">Cargando citas...</span>
                    </div>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12">
                    <div className="flex flex-col items-center gap-3">
                      <Calendar className="h-10 w-10 text-sentry-on-dark-muted/40" />
                      <p className="text-sm text-sentry-on-dark-muted">No hay citas para este día</p>
                      <button onClick={() => setShowCreate(true)} className="text-sm text-sentry-lime hover:underline">
                        Crear una cita
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((appointment) => (
                  <tr key={appointment.id} className="table-row-dark cursor-pointer" onClick={() => openEditModal(appointment)}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-sentry-on-dark-muted" />
                        <span className="text-sm text-white">
                          {format(new Date(appointment.scheduledDate), 'HH:mm')}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-sentry-on-dark-muted" />
                        <span className="text-sm text-white">
                          {appointment.customer?.firstName} {appointment.customer?.lastName}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Car className="h-4 w-4 text-sentry-on-dark-muted" />
                        <span className="text-sm text-white">
                          {appointment.vehicle?.make} {appointment.vehicle?.model}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-sm text-white font-medium">{appointment.title}</div>
                      <div className="text-xs text-sentry-on-dark-muted">{appointment.serviceType}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={statusLabels[appointment.status]?.className || 'pill-dark'}>
                        {statusLabels[appointment.status]?.label || appointment.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-sentry-on-dark-muted">
                      {appointment.estimatedDuration} min
                    </td>
                    <td className="px-4 py-3 text-sm text-sentry-on-dark-muted">
                      #{appointment.bayNumber || '-'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        {appointment.status === 'scheduled' && (
                          <button
                            onClick={() => updateMutation.mutate({ id: appointment.id, data: { status: 'confirmed' } })}
                            className="p-1.5 rounded hover:bg-sentry-violet-deep text-sentry-lime"
                            title="Confirmar"
                          >
                            <CheckCircle className="h-4 w-4" />
                          </button>
                        )}
                        {(appointment.status === 'scheduled' || appointment.status === 'confirmed') && (
                          <button
                            onClick={() => updateMutation.mutate({ id: appointment.id, data: { status: 'in_progress' } })}
                            className="p-1.5 rounded hover:bg-sentry-violet-deep text-sentry-violet"
                            title="Iniciar"
                          >
                            <Wrench className="h-4 w-4" />
                          </button>
                        )}
                        {appointment.status !== 'cancelled' && appointment.status !== 'completed' && (
                          <button
                            onClick={() => updateMutation.mutate({ id: appointment.id, data: { status: 'cancelled' } })}
                            className="p-1.5 rounded hover:bg-sentry-violet-deep text-sentry-pink"
                            title="Cancelar"
                          >
                            <XCircle className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          onClick={() => deleteMutation.mutate(appointment.id)}
                          className="p-1.5 rounded hover:bg-sentry-violet-deep text-sentry-pink/60"
                          title="Eliminar"
                        >
                          <AlertCircle className="h-4 w-4" />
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

      {/* Create/Edit modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="card max-w-lg w-full max-h-[90vh] overflow-y-auto p-6">
            <h2 className="text-h-sm font-display text-white mb-4">
              {showEdit ? 'Editar Cita' : 'Nueva Cita'}
            </h2>
            {error && (
              <div className="mb-4 p-3 rounded-lg bg-sentry-pink/10 border border-sentry-pink/30 text-sentry-pink text-sm flex items-center gap-2">
                <AlertCircle className="h-4 w-4" />
                {error}
              </div>
            )}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Título *</label>
                <input
                  type="text"
                  value={createForm.title}
                  onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
                  className="input-field"
                  placeholder="Ej: Cambio de aceite"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Cliente *</label>
                <select
                  value={createForm.customerId}
                  onChange={(e) => handleCustomerChange(e.target.value)}
                  className="input-field"
                >
                  <option value="">Seleccionar cliente...</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>{c.firstName} {c.lastName} — {c.phone}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Vehículo</label>
                <select
                  value={createForm.vehicleId}
                  onChange={(e) => setCreateForm({ ...createForm, vehicleId: e.target.value })}
                  className="input-field"
                  disabled={!createForm.customerId}
                >
                  <option value="">{createForm.customerId ? 'Seleccionar vehículo...' : 'Primero selecciona un cliente'}</option>
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>{v.make} {v.model} {v.year} — {v.licensePlate || 'Sin placa'}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Fecha y Hora *</label>
                <input
                  type="datetime-local"
                  value={createForm.scheduledDate}
                  onChange={(e) => setCreateForm({ ...createForm, scheduledDate: e.target.value })}
                  className="input-field"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Duración (min)</label>
                  <input
                    type="number"
                    value={createForm.estimatedDuration}
                    onChange={(e) => setCreateForm({ ...createForm, estimatedDuration: Number(e.target.value) })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Bahía</label>
                  <input
                    type="number"
                    value={createForm.bayNumber}
                    onChange={(e) => setCreateForm({ ...createForm, bayNumber: Number(e.target.value) })}
                    className="input-field"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Tipo de Servicio</label>
                <select
                  value={createForm.serviceType}
                  onChange={(e) => setCreateForm({ ...createForm, serviceType: e.target.value })}
                  className="input-field"
                >
                  <option value="">Seleccionar...</option>
                  <option value="Mantenimiento">Mantenimiento</option>
                  <option value="Frenos">Frenos</option>
                  <option value="Suspensión">Suspensión</option>
                  <option value="Transmisión">Transmisión</option>
                  <option value="Diagnóstico">Diagnóstico</option>
                  <option value="Eléctrico">Eléctrico</option>
                  <option value="Aire Acondicionado">Aire Acondicionado</option>
                  <option value="Otro">Otro</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Notas</label>
                <textarea
                  value={createForm.notes}
                  onChange={(e) => setCreateForm({ ...createForm, notes: e.target.value })}
                  className="input-field min-h-[80px]"
                  placeholder="Notas adicionales..."
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => { setShowCreate(false); setShowEdit(null); setError(null) }}
                className="btn-ghost"
              >
                Cancelar
              </button>
              <button onClick={handleSave} className="btn-primary">
                {showEdit ? 'Guardar Cambios' : 'Crear Cita'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
