import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../utils/api'
import { Save, Settings, Bell, MessageSquare, CreditCard, Wrench } from 'lucide-react'

export function SettingsPage() {
  const [form, setForm] = useState<any>({})
  const [activeTab, setActiveTab] = useState('general')
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['settings'],
    queryFn: async () => {
      const res = await api.get('/settings')
      return res.data
    },
  })

  useEffect(() => {
    if (data?.settings) {
      setForm(data.settings)
    }
  }, [data])

  const updateMutation = useMutation({
    mutationFn: async (body: any) => {
      const res = await api.patch('/settings', body)
      return res.data
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['settings'] }),
  })

  const tabs = [
    { id: 'general', label: 'General', icon: Settings },
    { id: 'notifications', label: 'Notificaciones', icon: Bell },
    { id: 'integrations', label: 'Integraciones', icon: MessageSquare },
    { id: 'features', label: 'Funciones', icon: Wrench },
  ]

  const handleSave = () => {
    updateMutation.mutate(form)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-sentry-on-dark-muted">Cargando...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-h-md font-display text-white">Configuración</h1>
          <p className="text-sm text-sentry-on-dark-muted mt-1">
            Personaliza tu taller
          </p>
        </div>
        <button onClick={handleSave} className="btn-primary">
          <Save className="h-4 w-4 mr-2" />
          Guardar Cambios
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar tabs */}
        <div className="lg:w-64 space-y-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-sentry-violet-deep text-white'
                  : 'text-sentry-on-dark-muted hover:bg-sentry-on-dark-faint hover:text-white'
              }`}
            >
              <tab.icon className="h-5 w-5" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 card p-6">
          {activeTab === 'general' && (
            <div className="space-y-6">
              <h2 className="text-h-sm font-display text-white">Información del Negocio</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Nombre del Negocio</label>
                  <input
                    type="text"
                    value={form.businessName || ''}
                    onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Moneda</label>
                  <select
                    value={form.currency || 'USD'}
                    onChange={(e) => setForm({ ...form, currency: e.target.value })}
                    className="input-field"
                  >
                    <option value="USD">USD - Dólar</option>
                    <option value="MXN">MXN - Peso Mexicano</option>
                    <option value="EUR">EUR - Euro</option>
                    <option value="COP">COP - Peso Colombiano</option>
                    <option value="ARS">ARS - Peso Argentino</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Tasa de Impuesto (%)</label>
                  <input
                    type="number"
                    value={form.taxRate || 0}
                    onChange={(e) => setForm({ ...form, taxRate: Number(e.target.value) })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Tarifa de Mano de Obra (hora)</label>
                  <input
                    type="number"
                    value={form.defaultLaborRate || 0}
                    onChange={(e) => setForm({ ...form, defaultLaborRate: Number(e.target.value) })}
                    className="input-field"
                  />
                </div>
              </div>

              <h2 className="text-h-sm font-display text-white mt-8">Horario de Trabajo</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Hora Inicio</label>
                  <input
                    type="time"
                    value={form.workingHoursStart || '08:00'}
                    onChange={(e) => setForm({ ...form, workingHoursStart: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Hora Fin</label>
                  <input
                    type="time"
                    value={form.workingHoursEnd || '18:00'}
                    onChange={(e) => setForm({ ...form, workingHoursEnd: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Número de Bahías</label>
                  <input
                    type="number"
                    value={form.bayCount || 4}
                    onChange={(e) => setForm({ ...form, bayCount: Number(e.target.value) })}
                    className="input-field"
                  />
                </div>
              </div>

              <h2 className="text-h-sm font-display text-white mt-8">Branding</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Color Primario</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={form.primaryColor || '#150f23'}
                      onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
                      className="h-10 w-10 rounded cursor-pointer"
                    />
                    <span className="text-sm text-sentry-on-dark-muted">{form.primaryColor || '#150f23'}</span>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Color Acento</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={form.accentColor || '#c2ef4e'}
                      onChange={(e) => setForm({ ...form, accentColor: e.target.value })}
                      className="h-10 w-10 rounded cursor-pointer"
                    />
                    <span className="text-sm text-sentry-on-dark-muted">{form.accentColor || '#c2ef4e'}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <h2 className="text-h-sm font-display text-white">Notificaciones Automáticas</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-sentry-surface-card rounded-lg border border-sentry-hairline-violet">
                  <div>
                    <div className="text-sm font-medium text-white">Notificar al Cliente</div>
                    <div className="text-xs text-sentry-on-dark-muted">Enviar notificaciones automáticas a los clientes</div>
                  </div>
                  <button
                    onClick={() => setForm({ ...form, autoNotifyCustomer: !form.autoNotifyCustomer })}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      form.autoNotifyCustomer ? 'bg-sentry-lime' : 'bg-sentry-hairline-violet'
                    }`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      form.autoNotifyCustomer ? 'translate-x-6' : 'translate-x-1'
                    }`} />
                  </button>
                </div>
                <div className="flex items-center justify-between p-4 bg-sentry-surface-card rounded-lg border border-sentry-hairline-violet">
                  <div>
                    <div className="text-sm font-medium text-white">Cambio de Estado</div>
                    <div className="text-xs text-sentry-on-dark-muted">Notificar cuando cambia el estado de una orden</div>
                  </div>
                  <button
                    onClick={() => setForm({ ...form, notifyOnStatusChange: !form.notifyOnStatusChange })}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      form.notifyOnStatusChange ? 'bg-sentry-lime' : 'bg-sentry-hairline-violet'
                    }`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      form.notifyOnStatusChange ? 'translate-x-6' : 'translate-x-1'
                    }`} />
                  </button>
                </div>
                <div className="flex items-center justify-between p-4 bg-sentry-surface-card rounded-lg border border-sentry-hairline-violet">
                  <div>
                    <div className="text-sm font-medium text-white">Orden Completada</div>
                    <div className="text-xs text-sentry-on-dark-muted">Notificar cuando una orden está lista</div>
                  </div>
                  <button
                    onClick={() => setForm({ ...form, notifyOnCompletion: !form.notifyOnCompletion })}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      form.notifyOnCompletion ? 'bg-sentry-lime' : 'bg-sentry-hairline-violet'
                    }`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      form.notifyOnCompletion ? 'translate-x-6' : 'translate-x-1'
                    }`} />
                  </button>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">
                    Horas antes de recordatorio
                  </label>
                  <input
                    type="number"
                    value={form.reminderHoursBefore || 24}
                    onChange={(e) => setForm({ ...form, reminderHoursBefore: Number(e.target.value) })}
                    className="input-field max-w-[200px]"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'integrations' && (
            <div className="space-y-6">
              <h2 className="text-h-sm font-display text-white">WhatsApp</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-sentry-surface-card rounded-lg border border-sentry-hairline-violet">
                  <div className="flex items-center gap-3">
                    <MessageSquare className="h-5 w-5 text-sentry-lime" />
                    <div>
                      <div className="text-sm font-medium text-white">WhatsApp Business</div>
                      <div className="text-xs text-sentry-on-dark-muted">Enviar mensajes a clientes vía WhatsApp</div>
                    </div>
                  </div>
                  <button
                    onClick={() => setForm({ ...form, whatsappEnabled: !form.whatsappEnabled })}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      form.whatsappEnabled ? 'bg-sentry-lime' : 'bg-sentry-hairline-violet'
                    }`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      form.whatsappEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`} />
                  </button>
                </div>
                {form.whatsappEnabled && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Número de WhatsApp</label>
                      <input
                        type="text"
                        value={form.whatsappPhoneNumber || ''}
                        onChange={(e) => setForm({ ...form, whatsappPhoneNumber: e.target.value })}
                        className="input-field"
                        placeholder="+521234567890"
                      />
                    </div>
                  </div>
                )}
              </div>

              <h2 className="text-h-sm font-display text-white mt-8">QuickBooks</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-sentry-surface-card rounded-lg border border-sentry-hairline-violet">
                  <div className="flex items-center gap-3">
                    <CreditCard className="h-5 w-5 text-sentry-violet" />
                    <div>
                      <div className="text-sm font-medium text-white">QuickBooks</div>
                      <div className="text-xs text-sentry-on-dark-muted">Sincronización contable</div>
                    </div>
                  </div>
                  <button
                    onClick={() => setForm({ ...form, quickbooksEnabled: !form.quickbooksEnabled })}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      form.quickbooksEnabled ? 'bg-sentry-lime' : 'bg-sentry-hairline-violet'
                    }`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      form.quickbooksEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'features' && (
            <div className="space-y-6">
              <h2 className="text-h-sm font-display text-white">Funciones del Sistema</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-sentry-surface-card rounded-lg border border-sentry-hairline-violet">
                  <div>
                    <div className="text-sm font-medium text-white">Facturación</div>
                    <div className="text-xs text-sentry-on-dark-muted">Generar facturas para órdenes completadas</div>
                  </div>
                  <button
                    onClick={() => setForm({ ...form, enableInvoicing: !form.enableInvoicing })}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      form.enableInvoicing ? 'bg-sentry-lime' : 'bg-sentry-hairline-violet'
                    }`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      form.enableInvoicing ? 'translate-x-6' : 'translate-x-1'
                    }`} />
                  </button>
                </div>
                <div className="flex items-center justify-between p-4 bg-sentry-surface-card rounded-lg border border-sentry-hairline-violet">
                  <div>
                    <div className="text-sm font-medium text-white">Inspección Digital</div>
                    <div className="text-xs text-sentry-on-dark-muted">Inspecciones digitales de vehículos</div>
                  </div>
                  <button
                    onClick={() => setForm({ ...form, enableDigitalInspection: !form.enableDigitalInspection })}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      form.enableDigitalInspection ? 'bg-sentry-lime' : 'bg-sentry-hairline-violet'
                    }`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      form.enableDigitalInspection ? 'translate-x-6' : 'translate-x-1'
                    }`} />
                  </button>
                </div>
                <div className="flex items-center justify-between p-4 bg-sentry-surface-card rounded-lg border border-sentry-hairline-violet">
                  <div>
                    <div className="text-sm font-medium text-white">Portal de Clientes</div>
                    <div className="text-xs text-sentry-on-dark-muted">Permitir a clientes ver estado de órdenes</div>
                  </div>
                  <button
                    onClick={() => setForm({ ...form, enableCustomerPortal: !form.enableCustomerPortal })}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      form.enableCustomerPortal ? 'bg-sentry-lime' : 'bg-sentry-hairline-violet'
                    }`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      form.enableCustomerPortal ? 'translate-x-6' : 'translate-x-1'
                    }`} />
                  </button>
                </div>
                <div className="flex items-center justify-between p-4 bg-sentry-surface-card rounded-lg border border-sentry-hairline-violet">
                  <div>
                    <div className="text-sm font-medium text-white">Programa de Lealtad</div>
                    <div className="text-xs text-sentry-on-dark-muted">Puntos por servicios para clientes</div>
                  </div>
                  <button
                    onClick={() => setForm({ ...form, enableLoyaltyProgram: !form.enableLoyaltyProgram })}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      form.enableLoyaltyProgram ? 'bg-sentry-lime' : 'bg-sentry-hairline-violet'
                    }`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      form.enableLoyaltyProgram ? 'translate-x-6' : 'translate-x-1'
                    }`} />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
