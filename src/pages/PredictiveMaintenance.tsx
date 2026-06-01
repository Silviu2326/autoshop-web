import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  usePredictiveAlerts,
  useDismissAlert,
  useCompleteAlert,
  useGenerateAlerts,
  type Alert,
} from '../hooks/usePredictiveMaintenance'
import {
  useServicePatterns,
  useCalculatePatterns,
  usePredictiveAlertSettings,
  useUpdatePredictiveAlertSettings,
} from '../hooks/useServicePatterns'
import {
  AlertTriangle,
  CheckCircle,
  XCircle,
  Wrench,
  RefreshCw,
  Filter,
  ChevronRight,
  Shield,
  Car,
  Clock,
  Settings,
  Bell,
  BarChart3,
  ChevronDown,
  ChevronUp,
  Activity,
} from 'lucide-react'

function SeverityBadge({ severity }: { severity: Alert['severity'] }) {
  const colors = {
    low: 'bg-sentry-lime/20 text-sentry-lime border-sentry-lime/30',
    medium: 'bg-sentry-warning/20 text-sentry-warning border-sentry-warning/30',
    high: 'bg-sentry-warning/20 text-sentry-warning border-sentry-warning/30',
    critical: 'bg-sentry-pink/20 text-sentry-pink border-sentry-pink/30',
  }
  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${colors[severity]}`}>
      {severity === 'critical' ? 'Crítico' : severity === 'high' ? 'Alto' : severity === 'medium' ? 'Medio' : 'Bajo'}
    </span>
  )
}

function StatusBadge({ status }: { status: Alert['status'] }) {
  const colors = {
    active: 'bg-sentry-surface-card/20 text-sentry-on-dark',
    dismissed: 'bg-sentry-on-dark-faint/20 text-sentry-on-dark-muted',
    completed: 'bg-sentry-lime/20 text-sentry-lime',
  }
  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[status]}`}>
      {status === 'active' ? 'Activo' : status === 'dismissed' ? 'Descartado' : 'Completado'}
    </span>
  )
}

function ServiceTypeIcon({ type }: { type: string }) {
  const icons: Record<string, any> = {
    oil_change: 'Cambio de Aceite',
    brake_pads: 'Frenos',
    tire_rotation: 'Neumáticos',
    transmission_flush: 'Transmisión',
    timing_belt: 'Correa Distribución',
    air_filter: 'Filtro Aire',
    fuel_filter: 'Filtro Combustible',
    spark_plugs: 'Bujías',
    coolant_flush: 'Refrigerante',
    brake_fluid: 'Líquido Frenos',
  }
  return (
    <span className="text-sm text-sentry-on-dark-muted">
      {icons[type] || type}
    </span>
  )
}

export function PredictiveMaintenancePage() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<'alerts' | 'patterns' | 'settings'>('alerts')
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'dismissed' | 'completed'>('all')
  const [filterSeverity, setFilterSeverity] = useState<'all' | 'critical' | 'high' | 'medium' | 'low'>('all')
  const [showFilters, setShowFilters] = useState(false)
  const [expandedAlert, setExpandedAlert] = useState<string | null>(null)
  const [showSettingsForm, setShowSettingsForm] = useState(false)

  const { data: alerts, isLoading: alertsLoading } = usePredictiveAlerts()
  const { data: patterns, isLoading: patternsLoading } = useServicePatterns()
  const { data: settings, isLoading: settingsLoading } = usePredictiveAlertSettings()
  const dismissAlert = useDismissAlert()
  const completeAlert = useCompleteAlert()
  const generateAlerts = useGenerateAlerts()
  const calculatePatterns = useCalculatePatterns()
  const updateSettings = useUpdatePredictiveAlertSettings()

  const filteredAlerts = alerts?.filter((alert: Alert) => {
    if (filterStatus !== 'all' && alert.status !== filterStatus) return false
    if (filterSeverity !== 'all' && alert.severity !== filterSeverity) return false
    return true
  }) || []

  const activeAlerts = alerts?.filter((a: Alert) => a.status === 'active') || []
  const criticalAlerts = activeAlerts.filter((a: Alert) => a.severity === 'critical')
  const highAlerts = activeAlerts.filter((a: Alert) => a.severity === 'high')

  const handleDismiss = (alertId: string) => {
    dismissAlert.mutate({ id: alertId })
  }

  const handleComplete = (alertId: string) => {
    completeAlert.mutate(alertId)
  }

  const handleGenerate = () => {
    generateAlerts.mutate()
  }

  const handleCalculatePatterns = () => {
    calculatePatterns.mutate()
  }

  const isLoading = alertsLoading || patternsLoading || settingsLoading

  return (
    <div className="min-h-screen bg-sentry-surface-card text-white">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <Shield size={28} className="text-sentry-on-dark" />
              Mantenimiento Predictivo
            </h1>
            <p className="text-sentry-on-dark-muted mt-1">
              Alertas inteligentes basadas en historial de servicios
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/analytics')}
              className="flex items-center gap-2 px-4 py-2 bg-sentry-surface-card border border-sentry-hairline-violet rounded-lg text-sm font-medium hover:bg-sentry-surface-elevated transition-colors"
            >
              <BarChart3 size={16} />
              Analítica
            </button>
            <button
              onClick={handleGenerate}
              disabled={generateAlerts.isPending}
              className="flex items-center gap-2 px-4 py-2 bg-sentry-surface-card rounded-lg text-sm font-medium hover:bg-sentry-surface-card transition-colors disabled:opacity-50"
            >
              <RefreshCw size={16} className={generateAlerts.isPending ? 'animate-spin' : ''} />
              Generar Alertas
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-sentry-surface-card border border-sentry-hairline-violet rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-sentry-on-dark-muted">Alertas Activas</p>
                <p className="text-2xl font-bold text-white">{activeAlerts.length}</p>
              </div>
              <Bell size={24} className="text-sentry-on-dark" />
            </div>
          </div>
          <div className="bg-sentry-surface-card border border-sentry-hairline-violet rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-sentry-on-dark-muted">Críticas</p>
                <p className="text-2xl font-bold text-sentry-pink">{criticalAlerts.length}</p>
              </div>
              <AlertTriangle size={24} className="text-sentry-pink" />
            </div>
          </div>
          <div className="bg-sentry-surface-card border border-sentry-hairline-violet rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-sentry-on-dark-muted">Altas</p>
                <p className="text-2xl font-bold text-sentry-warning">{highAlerts.length}</p>
              </div>
              <AlertTriangle size={24} className="text-sentry-warning" />
            </div>
          </div>
          <div className="bg-sentry-surface-card border border-sentry-hairline-violet rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-sentry-on-dark-muted">Patrones</p>
                <p className="text-2xl font-bold text-white">{patterns?.length || 0}</p>
              </div>
              <Activity size={24} className="text-sentry-lime" />
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {[
            { id: 'alerts', label: 'Alertas', icon: Bell },
            { id: 'patterns', label: 'Patrones de Servicio', icon: Activity },
            { id: 'settings', label: 'Configuración', icon: Settings },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-sentry-surface-card text-white'
                  : 'bg-sentry-surface-card text-sentry-on-dark-muted hover:text-white'
              }`}
            >
              <tab.icon size={16} />
              {tab.label}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <RefreshCw size={32} className="text-sentry-on-dark animate-spin" />
          </div>
        ) : (
          <div>
            {/* Alerts Tab */}
            {activeTab === 'alerts' && (
              <div className="space-y-6">
                {/* Filters */}
                <div className="bg-sentry-surface-card border border-sentry-hairline-violet rounded-lg p-4">
                  <button
                    onClick={() => setShowFilters(!showFilters)}
                    className="flex items-center gap-2 text-sm text-sentry-on-dark-muted hover:text-white transition-colors"
                  >
                    <Filter size={16} />
                    Filtros
                    {showFilters ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                  {showFilters && (
                    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm text-sentry-on-dark-muted mb-2 block">Estado</label>
                        <div className="flex gap-2">
                          {(['all', 'active', 'dismissed', 'completed'] as const).map(s => (
                            <button
                              key={s}
                              onClick={() => setFilterStatus(s)}
                              className={`px-3 py-1 rounded-lg text-xs ${
                                filterStatus === s
                                  ? 'bg-sentry-surface-card text-white'
                                  : 'bg-sentry-surface-elevated text-sentry-on-dark-muted hover:text-white'
                              }`}
                            >
                              {s === 'all' ? 'Todos' : s === 'active' ? 'Activos' : s === 'dismissed' ? 'Descartados' : 'Completados'}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="text-sm text-sentry-on-dark-muted mb-2 block">Severidad</label>
                        <div className="flex gap-2">
                          {(['all', 'critical', 'high', 'medium', 'low'] as const).map(s => (
                            <button
                              key={s}
                              onClick={() => setFilterSeverity(s)}
                              className={`px-3 py-1 rounded-lg text-xs ${
                                filterSeverity === s
                                  ? 'bg-sentry-surface-card text-white'
                                  : 'bg-sentry-surface-elevated text-sentry-on-dark-muted hover:text-white'
                              }`}
                            >
                              {s === 'all' ? 'Todas' : s === 'critical' ? 'Crítica' : s === 'high' ? 'Alta' : s === 'medium' ? 'Media' : 'Baja'}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Alerts List */}
                {filteredAlerts.length === 0 ? (
                  <div className="bg-sentry-surface-card border border-sentry-hairline-violet rounded-lg p-12 text-center">
                    <Shield size={48} className="mx-auto text-sentry-on-dark-faint mb-4" />
                    <p className="text-sentry-on-dark-muted">No hay alertas que coincidan con los filtros</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredAlerts.map((alert: Alert) => (
                      <div
                        key={alert.id}
                        className="bg-sentry-surface-card border border-sentry-hairline-violet rounded-lg overflow-hidden"
                      >
                        <div
                          className="p-4 cursor-pointer hover:bg-sentry-surface-card transition-colors"
                          onClick={() => setExpandedAlert(expandedAlert === alert.id ? null : alert.id)}
                        >
                          <div className="flex items-start gap-4">
                            <div className={`p-2 rounded-lg ${
                              alert.severity === 'critical' ? 'bg-sentry-pink/20' :
                              alert.severity === 'high' ? 'bg-sentry-warning/20' :
                              alert.severity === 'medium' ? 'bg-sentry-warning/20' :
                              'bg-sentry-lime/20'
                            }`}>
                              <AlertTriangle size={20} className={
                                alert.severity === 'critical' ? 'text-sentry-pink' :
                                alert.severity === 'high' ? 'text-sentry-warning' :
                                alert.severity === 'medium' ? 'text-sentry-warning' :
                                'text-sentry-lime'
                              } />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <h3 className="font-semibold text-white">{alert.title}</h3>
                                  <SeverityBadge severity={alert.severity} />
                                  <StatusBadge status={alert.status} />
                                </div>
                                <span className="text-xs text-sentry-on-dark-faint">
                                  {new Date(alert.triggeredAt).toLocaleDateString('es')}
                                </span>
                              </div>
                              <p className="text-sm text-sentry-on-dark-muted mt-1">{alert.description}</p>
                              {alert.vehicle && (
                                <div className="flex items-center gap-4 mt-2 text-xs text-sentry-on-dark-faint">
                                  <span className="flex items-center gap-1">
                                    <Car size={12} />
                                    {alert.vehicle.make} {alert.vehicle.model} ({alert.vehicle.year})
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Clock size={12} />
                                    {alert.vehicle.currentMileage?.toLocaleString()} km
                                  </span>
                                </div>
                              )}
                            </div>
                            <ChevronRight size={16} className={`text-sentry-on-dark-faint transition-transform ${expandedAlert === alert.id ? 'rotate-90' : ''}`} />
                          </div>
                        </div>

                        {expandedAlert === alert.id && (
                          <div className="border-t border-sentry-hairline-violet p-4">
                            {alert.predictedService && (
                              <div className="mb-3">
                                <p className="text-xs text-sentry-on-dark-muted">Servicio Predicted</p>
                                <p className="text-sm text-white">{alert.predictedService}</p>
                              </div>
                            )}
                            {alert.predictedCost && (
                              <div className="mb-3">
                                <p className="text-xs text-sentry-on-dark-muted">Costo Estimado</p>
                                <p className="text-sm text-white">${alert.predictedCost}</p>
                              </div>
                            )}
                            {alert.recommendedActions.length > 0 && (
                              <div className="mb-4">
                                <p className="text-xs text-sentry-on-dark-muted mb-2">Acciones Recomendadas</p>
                                <div className="space-y-1">
                                  {alert.recommendedActions.map((action, i) => (
                                    <div key={i} className="flex items-center gap-2 text-sm text-sentry-on-dark">
                                      <CheckCircle size={14} className="text-sentry-on-dark" />
                                      {action}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                            {alert.odometerAtTrigger && (
                              <p className="text-xs text-sentry-on-dark-faint mb-4">
                                Odómetro al disparar: {alert.odometerAtTrigger.toLocaleString()} km
                              </p>
                            )}
                            <div className="flex items-center gap-2">
                              {alert.status === 'active' && (
                                <>
                                  <button
                                    onClick={() => handleComplete(alert.id)}
                                    className="flex items-center gap-2 px-3 py-2 bg-sentry-lime/20 text-sentry-lime rounded-lg text-sm hover:bg-sentry-lime/30 transition-colors"
                                  >
                                    <CheckCircle size={16} />
                                    Completar
                                  </button>
                                  <button
                                    onClick={() => handleDismiss(alert.id)}
                                    className="flex items-center gap-2 px-3 py-2 bg-sentry-on-dark-faint/20 text-sentry-on-dark-muted rounded-lg text-sm hover:bg-sentry-on-dark-faint/30 transition-colors"
                                  >
                                    <XCircle size={16} />
                                    Descartar
                                  </button>
                                </>
                              )}
                              <button
                                onClick={() => navigate(`/work-orders/new?alert=${alert.id}`)}
                                className="flex items-center gap-2 px-3 py-2 bg-sentry-surface-card/20 text-sentry-on-dark rounded-lg text-sm hover:bg-sentry-surface-card/30 transition-colors"
                              >
                                <Wrench size={16} />
                                Crear Orden
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Patterns Tab */}
            {activeTab === 'patterns' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <p className="text-sentry-on-dark-muted">
                    Patrones de servicio calculados desde el historial de órdenes de trabajo
                  </p>
                  <button
                    onClick={handleCalculatePatterns}
                    disabled={calculatePatterns.isPending}
                    className="flex items-center gap-2 px-4 py-2 bg-sentry-surface-card rounded-lg text-sm font-medium hover:bg-sentry-surface-card transition-colors disabled:opacity-50"
                  >
                    <RefreshCw size={16} className={calculatePatterns.isPending ? 'animate-spin' : ''} />
                    Recalcular Patrones
                  </button>
                </div>

                {patterns?.length === 0 ? (
                  <div className="bg-sentry-surface-card border border-sentry-hairline-violet rounded-lg p-12 text-center">
                    <Activity size={48} className="mx-auto text-sentry-on-dark-faint mb-4" />
                    <p className="text-sentry-on-dark-muted">No hay patrones calculados aún</p>
                    <p className="text-sm text-sentry-on-dark-faint mt-2">Haz clic en "Recalcular Patrones" para analizar el historial</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {patterns?.map((pattern: any) => (
                      <div key={pattern.id} className="bg-sentry-surface-card border border-sentry-hairline-violet rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="font-semibold text-white">
                            {pattern.make} {pattern.model}
                          </h3>
                          <span className="text-xs text-sentry-on-dark-faint">
                            {pattern.sampleSize} muestras
                          </span>
                        </div>
                        <ServiceTypeIcon type={pattern.serviceType} />
                        <div className="mt-3 space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-sentry-on-dark-muted">Intervalo promedio</span>
                            <span className="text-white font-medium">
                              {pattern.avgIntervalDays ? `${pattern.avgIntervalDays} días` : 'N/A'}
                            </span>
                          </div>
                          {pattern.minIntervalMiles && pattern.maxIntervalMiles && (
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-sentry-on-dark-muted">Rango (km)</span>
                              <span className="text-white font-medium">
                                {pattern.minIntervalMiles?.toLocaleString()} - {pattern.maxIntervalMiles?.toLocaleString()}
                              </span>
                            </div>
                          )}
                          {pattern.stddevIntervalDays && (
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-sentry-on-dark-muted">Desviación</span>
                              <span className="text-white font-medium">±{pattern.stddevIntervalDays} días</span>
                            </div>
                          )}
                        </div>
                        <p className="text-xs text-sentry-on-dark-faint mt-3">
                          Último cálculo: {new Date(pattern.lastCalculatedAt).toLocaleDateString('es')}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Settings Tab */}
            {activeTab === 'settings' && settings && (
              <div className="bg-sentry-surface-card border border-sentry-hairline-violet rounded-lg p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-white">Configuración de Alertas</h3>
                  <button
                    onClick={() => setShowSettingsForm(!showSettingsForm)}
                    className="px-4 py-2 bg-sentry-surface-card rounded-lg text-sm font-medium hover:bg-sentry-surface-card transition-colors"
                  >
                    {showSettingsForm ? 'Cancelar' : 'Editar'}
                  </button>
                </div>

                {showSettingsForm ? (
                  <SettingsForm
                    settings={settings}
                    onSave={(updates) => {
                      updateSettings.mutate(updates)
                      setShowSettingsForm(false)
                    }}
                    onCancel={() => setShowSettingsForm(false)}
                  />
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div>
                      <p className="text-sm text-sentry-on-dark-muted mb-1">Umbral de Kilometraje</p>
                      <p className="text-lg font-medium text-white">{settings.mileageThreshold} km</p>
                      <p className="text-xs text-sentry-on-dark-faint">Alertar cuando queden X km</p>
                    </div>
                    <div>
                      <p className="text-sm text-sentry-on-dark-muted mb-1">Umbral de Días</p>
                      <p className="text-lg font-medium text-white">{settings.daysThreshold} días</p>
                      <p className="text-xs text-sentry-on-dark-faint">Alertar cuando queden X días</p>
                    </div>
                    <div>
                      <p className="text-sm text-sentry-on-dark-muted mb-1">Usar Patrones Locales</p>
                      <p className="text-lg font-medium text-white">{settings.useLocalPatterns ? 'Sí' : 'No'}</p>
                      <p className="text-xs text-sentry-on-dark-faint">Basado en historial del taller</p>
                    </div>
                    <div>
                      <p className="text-sm text-sentry-on-dark-muted mb-1">Monitoreo OBD-II</p>
                      <p className="text-lg font-medium text-white">{settings.obdMonitoringEnabled ? 'Activado' : 'Desactivado'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-sentry-on-dark-muted mb-1">Cambio de Aceite</p>
                      <p className="text-lg font-medium text-white">{settings.oilChangeInterval?.toLocaleString()} km</p>
                    </div>
                    <div>
                      <p className="text-sm text-sentry-on-dark-muted mb-1">Pastillas de Freno</p>
                      <p className="text-lg font-medium text-white">{settings.brakePadInterval?.toLocaleString()} km</p>
                    </div>
                    <div>
                      <p className="text-sm text-sentry-on-dark-muted mb-1">Rotación de Neumáticos</p>
                      <p className="text-lg font-medium text-white">{settings.tireRotationInterval?.toLocaleString()} km</p>
                    </div>
                    <div>
                      <p className="text-sm text-sentry-on-dark-muted mb-1">Limpieza Transmisión</p>
                      <p className="text-lg font-medium text-white">{settings.transmissionFlushInterval?.toLocaleString()} km</p>
                    </div>
                    <div>
                      <p className="text-sm text-sentry-on-dark-muted mb-1">Correa de Distribución</p>
                      <p className="text-lg font-medium text-white">{settings.timingBeltInterval?.toLocaleString()} km</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function SettingsForm({ settings, onSave, onCancel }: {
  settings: any
  onSave: (updates: any) => void
  onCancel: () => void
}) {
  const [form, setForm] = useState({
    mileageThreshold: settings.mileageThreshold,
    daysThreshold: settings.daysThreshold,
    oilChangeInterval: settings.oilChangeInterval,
    brakePadInterval: settings.brakePadInterval,
    tireRotationInterval: settings.tireRotationInterval,
    transmissionFlushInterval: settings.transmissionFlushInterval,
    timingBeltInterval: settings.timingBeltInterval,
    airFilterInterval: settings.airFilterInterval,
    fuelFilterInterval: settings.fuelFilterInterval,
    sparkPlugInterval: settings.sparkPlugInterval,
    coolantFlushInterval: settings.coolantFlushInterval,
    brakeFluidInterval: settings.brakeFluidInterval,
    useLocalPatterns: settings.useLocalPatterns,
    obdMonitoringEnabled: settings.obdMonitoringEnabled,
  })

  const handleChange = (field: string, value: any) => {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { field: 'mileageThreshold', label: 'Umbral Kilometraje (km)', type: 'number' },
          { field: 'daysThreshold', label: 'Umbral Días', type: 'number' },
          { field: 'oilChangeInterval', label: 'Cambio de Aceite (km)', type: 'number' },
          { field: 'brakePadInterval', label: 'Pastillas de Freno (km)', type: 'number' },
          { field: 'tireRotationInterval', label: 'Rotación Neumáticos (km)', type: 'number' },
          { field: 'transmissionFlushInterval', label: 'Limpieza Transmisión (km)', type: 'number' },
          { field: 'timingBeltInterval', label: 'Correa Distribución (km)', type: 'number' },
          { field: 'airFilterInterval', label: 'Filtro Aire (km)', type: 'number' },
          { field: 'fuelFilterInterval', label: 'Filtro Combustible (km)', type: 'number' },
          { field: 'sparkPlugInterval', label: 'Bujías (km)', type: 'number' },
          { field: 'coolantFlushInterval', label: 'Refrigerante (km)', type: 'number' },
          { field: 'brakeFluidInterval', label: 'Líquido Frenos (km)', type: 'number' },
        ].map(({ field, label, type }) => (
          <div key={field}>
            <label className="text-sm text-sentry-on-dark-muted block mb-1">{label}</label>
            <input
              type={type}
              value={form[field as keyof typeof form]}
              onChange={(e) => handleChange(field, type === 'number' ? parseInt(e.target.value) || 0 : e.target.value)}
              className="w-full bg-sentry-surface-elevated border border-sentry-hairline-violet rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-sentry-hairline-violet"
            />
          </div>
        ))}
      </div>
      <div className="flex items-center gap-4">
        <label className="flex items-center gap-2 text-sm text-sentry-on-dark-muted cursor-pointer">
          <input
            type="checkbox"
            checked={form.useLocalPatterns}
            onChange={(e) => handleChange('useLocalPatterns', e.target.checked)}
            className="rounded border-sentry-hairline-violet bg-sentry-surface-elevated"
          />
          Usar patrones locales basados en historial
        </label>
        <label className="flex items-center gap-2 text-sm text-sentry-on-dark-muted cursor-pointer">
          <input
            type="checkbox"
            checked={form.obdMonitoringEnabled}
            onChange={(e) => handleChange('obdMonitoringEnabled', e.target.checked)}
            className="rounded border-sentry-hairline-violet bg-sentry-surface-elevated"
          />
          Monitoreo OBD-II
        </label>
      </div>
      <div className="flex gap-2">
        <button
          onClick={() => onSave(form)}
          className="px-4 py-2 bg-sentry-surface-card rounded-lg text-sm font-medium hover:bg-sentry-surface-card transition-colors"
        >
          Guardar
        </button>
        <button
          onClick={onCancel}
          className="px-4 py-2 bg-sentry-surface-elevated border border-sentry-hairline-violet rounded-lg text-sm text-sentry-on-dark-muted hover:text-white transition-colors"
        >
          Cancelar
        </button>
      </div>
    </div>
  )
}
