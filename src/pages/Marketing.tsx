import { useState } from 'react'
import { useMarketing } from '../hooks/useMarketing'
import { SimpleBarChart } from '../pages/Reports'
import {
  Megaphone, Users, Award, Zap, BarChart3, Send, Mail, MessageSquare,
  Loader2, Plus, CheckCircle, ToggleLeft, ToggleRight,
  ChevronRight, DollarSign, MousePointer, Target
} from 'lucide-react'

const tabs = [
  { id: 'campaigns', label: 'Campañas', icon: Megaphone },
  { id: 'leads', label: 'Leads', icon: Users },
  { id: 'loyalty', label: 'Lealtad', icon: Award },
  { id: 'automations', label: 'Automatizaciones', icon: Zap },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
]

export function MarketingPage() {
  const [activeTab, setActiveTab] = useState('campaigns')
  const [showCreateCampaign, setShowCreateCampaign] = useState(false)
  const [showCreateAutomation, setShowCreateAutomation] = useState(false)

  const {
    campaigns, leads, loyalty, automations, analytics,
    campaignsLoading, leadsLoading, automationsLoading,
    createCampaign, sendCampaign, followUpLead,
    saveLoyaltyConfig, createAutomation, toggleAutomation,
  } = useMarketing()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-h-md font-display text-white">Marketing</h1>
          <p className="text-sm text-sentry-on-dark-muted mt-1">Captación y retención de clientes</p>
        </div>
      </div>

      <div className="flex gap-1 bg-sentry-night rounded-lg p-1 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-sentry-violet-deep text-white'
                : 'text-sentry-on-dark-muted hover:text-white'
            }`}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'campaigns' && (
        <CampaignsTab
          campaigns={campaigns || []}
          loading={campaignsLoading}
          onCreate={() => setShowCreateCampaign(true)}
          onSend={sendCampaign.mutate}
        />
      )}
      {activeTab === 'leads' && (
        <LeadsTab
          leads={leads || []}
          loading={leadsLoading}
          onFollowUp={followUpLead.mutate}
        />
      )}
      {activeTab === 'loyalty' && (
        <LoyaltyTab
          config={loyalty}
          onSave={saveLoyaltyConfig.mutate}
          saving={saveLoyaltyConfig.isPending}
        />
      )}
      {activeTab === 'automations' && (
        <AutomationsTab
          automations={automations || []}
          loading={automationsLoading}
          onCreate={() => setShowCreateAutomation(true)}
          onToggle={toggleAutomation.mutate}
        />
      )}
      {activeTab === 'analytics' && (
        <AnalyticsTab analytics={analytics} />
      )}

      {/* Create Campaign Modal */}
      {showCreateCampaign && (
        <CreateCampaignModal
          onClose={() => setShowCreateCampaign(false)}
          onSubmit={createCampaign.mutate}
          isLoading={createCampaign.isPending}
        />
      )}

      {/* Create Automation Modal */}
      {showCreateAutomation && (
        <CreateAutomationModal
          onClose={() => setShowCreateAutomation(false)}
          onSubmit={createAutomation.mutate}
          isLoading={createAutomation.isPending}
        />
      )}
    </div>
  )
}

function CampaignsTab({ campaigns, loading, onCreate, onSend }: any) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-white uppercase tracking-button">Campañas</h3>
        <button onClick={onCreate} className="btn-primary">
          <Plus className="h-4 w-4 mr-2" />Nueva Campaña
        </button>
      </div>
      {loading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-sentry-violet" />
        </div>
      ) : campaigns.length === 0 ? (
        <div className="card py-12 text-center">
          <Megaphone className="h-10 w-10 text-sentry-on-dark-muted/40 mx-auto mb-3" />
          <p className="text-sm text-sentry-on-dark-muted">No hay campañas creadas</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {campaigns.map((c: any) => (
            <div key={c.id} className="card p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${
                  c.type === 'sms' ? 'bg-sentry-electric-blue/20' :
                  c.type === 'email' ? 'bg-sentry-violet/20' : 'bg-sentry-lime/20'
                }`}>
                  {c.type === 'sms' ? <MessageSquare className="h-4 w-4 text-sentry-electric-blue" /> :
                   c.type === 'email' ? <Mail className="h-4 w-4 text-sentry-violet" /> :
                   <MessageSquare className="h-4 w-4 text-sentry-lime" />}
                </div>
                <div>
                  <p className="text-sm text-white font-medium">{c.name}</p>
                  <p className="text-xs text-sentry-on-dark-muted">{c.type} — {c.status}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {c.status === 'draft' && (
                  <button onClick={() => onSend(c.id)} className="btn-ghost text-xs">
                    <Send className="h-3.5 w-3.5 mr-1" />Enviar
                  </button>
                )}
                <span className={`pill-dark ${
                  c.status === 'sent' ? 'text-sentry-lime' : 'text-sentry-on-dark-muted'
                }`}>
                  {c.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function LeadsTab({ leads, loading, onFollowUp }: any) {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-white uppercase tracking-button">Seguimiento de Leads</h3>
      {loading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-sentry-violet" />
        </div>
      ) : leads.length === 0 ? (
        <div className="card py-12 text-center">
          <Users className="h-10 w-10 text-sentry-on-dark-muted/40 mx-auto mb-3" />
          <p className="text-sm text-sentry-on-dark-muted">No hay leads registrados</p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-sentry-hairline-violet">
                  <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Cliente</th>
                  <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Origen</th>
                  <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Estado</th>
                  <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Valor Est.</th>
                  <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Último Contacto</th>
                  <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Acción</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((l: any) => (
                  <tr key={l.id} className="table-row-dark">
                    <td className="px-4 py-3 text-sm text-white">{l.customer?.firstName} {l.customer?.lastName}</td>
                    <td className="px-4 py-3 text-sm text-sentry-on-dark-muted">{l.source}</td>
                    <td className="px-4 py-3">
                      <span className={`pill-dark ${
                        l.status === 'converted' ? 'text-sentry-lime' :
                        l.status === 'lost' ? 'text-sentry-pink' : 'text-sentry-on-dark-muted'
                      }`}>{l.status}</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-white">${l.estimatedValue}</td>
                    <td className="px-4 py-3 text-sm text-sentry-on-dark-muted">
                      {l.lastContact ? new Date(l.lastContact).toLocaleDateString() : 'Nunca'}
                    </td>
                    <td className="px-4 py-3">
                      {l.status === 'new' && (
                        <button onClick={() => onFollowUp(l.id)} className="btn-ghost text-xs">
                          <ChevronRight className="h-3.5 w-3.5 mr-1" />Follow-up
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

function LoyaltyTab({ config, onSave, saving }: any) {
  const [points, setPoints] = useState(config?.pointsPerDollar || '1')
  const [rate, setRate] = useState(config?.redemptionRate || '0.01')
  const [tierName, setTierName] = useState('')
  const [tierMin, setTierMin] = useState('')
  const [tierDiscount, setTierDiscount] = useState('')
  const [tiers, setTiers] = useState(config?.tiers || [])

  const handleSave = () => {
    onSave({ pointsPerDollar: Number(points), redemptionRate: Number(rate), tiers })
  }

  const addTier = () => {
    if (!tierName || !tierMin) return
    setTiers([...tiers, { name: tierName, minPoints: Number(tierMin), discount: Number(tierDiscount) || 0 }])
    setTierName('')
    setTierMin('')
    setTierDiscount('')
  }

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-white uppercase tracking-button">Programa de Lealtad</h3>
      <div className="card p-6 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Puntos por $</label>
            <input type="number" step="0.1" value={points} onChange={(e) => setPoints(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Valor punto ($)</label>
            <input type="number" step="0.001" value={rate} onChange={(e) => setRate(e.target.value)} className="input-field" />
          </div>
        </div>

        <div className="border-t border-sentry-hairline-violet pt-4">
          <h4 className="text-sm font-bold text-white mb-3">Niveles</h4>
          <div className="flex gap-2 mb-3">
            <input placeholder="Nombre" value={tierName} onChange={(e) => setTierName(e.target.value)} className="input-field flex-1 text-sm" />
            <input type="number" placeholder="Min puntos" value={tierMin} onChange={(e) => setTierMin(e.target.value)} className="input-field w-28 text-sm" />
            <input type="number" placeholder="Desc %" value={tierDiscount} onChange={(e) => setTierDiscount(e.target.value)} className="input-field w-24 text-sm" />
            <button onClick={addTier} className="btn-ghost px-3"><Plus className="h-4 w-4" /></button>
          </div>
          <div className="space-y-1">
            {tiers.map((t: any, i: number) => (
              <div key={i} className="flex items-center justify-between p-2 rounded bg-sentry-surface-card text-sm">
                <span className="text-white">{t.name}</span>
                <span className="text-sentry-on-dark-muted">{t.minPoints} pts — {t.discount}% desc</span>
              </div>
            ))}
          </div>
        </div>

        <button onClick={handleSave} disabled={saving} className="btn-primary w-full">
          {saving ? 'Guardando...' : 'Guardar Configuración'}
        </button>
      </div>
    </div>
  )
}

function AutomationsTab({ automations, loading, onCreate, onToggle }: any) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-white uppercase tracking-button">Automatizaciones</h3>
        <button onClick={onCreate} className="btn-primary">
          <Plus className="h-4 w-4 mr-2" />Nueva Regla
        </button>
      </div>
      {loading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-sentry-violet" />
        </div>
      ) : automations.length === 0 ? (
        <div className="card py-12 text-center">
          <Zap className="h-10 w-10 text-sentry-on-dark-muted/40 mx-auto mb-3" />
          <p className="text-sm text-sentry-on-dark-muted">No hay automatizaciones activas</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {automations.map((a: any) => (
            <div key={a.id} className="card p-4 flex items-center justify-between">
              <div>
                <p className="text-sm text-white font-medium">{a.name}</p>
                <p className="text-xs text-sentry-on-dark-muted">Trigger: {a.trigger} → Action: {a.action}</p>
              </div>
              <button onClick={() => onToggle({ id: a.id, isActive: !a.isActive })} className="text-sentry-on-dark-muted hover:text-white">
                {a.isActive ? <ToggleRight className="h-6 w-6 text-sentry-lime" /> : <ToggleLeft className="h-6 w-6" />}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function AnalyticsTab({ analytics }: any) {
  if (!analytics) return (
    <div className="flex items-center justify-center py-8">
      <Loader2 className="h-6 w-6 animate-spin text-sentry-violet" />
    </div>
  )

  const { totals, analytics: rows } = analytics

  const chartData = (rows || []).slice(0, 7).map((r: any) => ({
    period: new Date(r.date).toLocaleDateString('es', { day: 'numeric', month: 'short' }),
    impressions: r.impressions || 0,
    clicks: r.clicks || 0,
    conversions: r.conversions || 0,
    revenue: Number(r.revenue) || 0,
  }))

  return (
    <div className="space-y-6">
      <h3 className="text-sm font-bold text-white uppercase tracking-button">Métricas de Marketing</h3>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card p-4">
          <div className="flex items-center justify-between mb-2">
            <Target className="h-5 w-5 text-sentry-violet" />
          </div>
          <div className="text-2xl font-bold text-white">{totals.impressions}</div>
          <div className="text-xs text-sentry-on-dark-muted uppercase tracking-button">Impresiones</div>
        </div>
        <div className="card p-4">
          <div className="flex items-center justify-between mb-2">
            <MousePointer className="h-5 w-5 text-sentry-lime" />
          </div>
          <div className="text-2xl font-bold text-white">{totals.clicks}</div>
          <div className="text-xs text-sentry-on-dark-muted uppercase tracking-button">Clicks</div>
        </div>
        <div className="card p-4">
          <div className="flex items-center justify-between mb-2">
            <CheckCircle className="h-5 w-5 text-sentry-pink" />
          </div>
          <div className="text-2xl font-bold text-white">{totals.conversions}</div>
          <div className="text-xs text-sentry-on-dark-muted uppercase tracking-button">Conversiones</div>
        </div>
        <div className="card p-4">
          <div className="flex items-center justify-between mb-2">
            <DollarSign className="h-5 w-5 text-sentry-lime" />
          </div>
          <div className="text-2xl font-bold text-white">${totals.revenue.toFixed(0)}</div>
          <div className="text-xs text-sentry-on-dark-muted uppercase tracking-button">Ingresos</div>
        </div>
      </div>

      {chartData.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card p-6">
            <h4 className="text-sm font-bold text-white uppercase tracking-button mb-4">Clicks por Día</h4>
            <SimpleBarChart data={chartData} labelKey="period" valueKey="clicks" color="#8058bc" />
          </div>
          <div className="card p-6">
            <h4 className="text-sm font-bold text-white uppercase tracking-button mb-4">Conversiones</h4>
            <SimpleBarChart data={chartData} labelKey="period" valueKey="conversions" color="#c2ef4e" />
          </div>
        </div>
      )}
    </div>
  )
}

function CreateCampaignModal({ onClose, onSubmit, isLoading }: any) {
  const [form, setForm] = useState({ name: '', type: 'email' as 'email' | 'sms' | 'whatsapp', content: '', status: 'draft' as 'draft' | 'scheduled' })

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      <div className="card max-w-lg w-full p-6">
        <h2 className="text-h-sm font-display text-white mb-4">Nueva Campaña</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Nombre</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Canal</label>
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as any })} className="input-field">
              <option value="email">Email</option>
              <option value="sms">SMS</option>
              <option value="whatsapp">WhatsApp</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Contenido</label>
            <textarea rows={4} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="input-field" />
          </div>
          <div className="flex justify-end gap-3">
            <button onClick={onClose} className="btn-ghost">Cancelar</button>
            <button onClick={() => onSubmit(form)} disabled={isLoading || !form.name || !form.content} className="btn-primary">
              {isLoading ? 'Creando...' : 'Crear'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function CreateAutomationModal({ onClose, onSubmit, isLoading }: any) {
  const [form, setForm] = useState({ name: '', trigger: 'days_since_service', action: 'send_email', conditions: {} })

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      <div className="card max-w-lg w-full p-6">
        <h2 className="text-h-sm font-display text-white mb-4">Nueva Automatización</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Nombre</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Trigger</label>
            <select value={form.trigger} onChange={(e) => setForm({ ...form, trigger: e.target.value })} className="input-field">
              <option value="mileage">Kilometraje</option>
              <option value="days_since_service">Días desde servicio</option>
              <option value="status_change">Cambio de estado</option>
              <option value="lead_inactive">Lead inactivo</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Acción</label>
            <select value={form.action} onChange={(e) => setForm({ ...form, action: e.target.value })} className="input-field">
              <option value="send_email">Enviar Email</option>
              <option value="send_sms">Enviar SMS</option>
              <option value="send_whatsapp">Enviar WhatsApp</option>
              <option value="request_review">Solicitar Reseña</option>
              <option value="create_reminder">Crear Recordatorio</option>
            </select>
          </div>
          <div className="flex justify-end gap-3">
            <button onClick={onClose} className="btn-ghost">Cancelar</button>
            <button onClick={() => onSubmit(form)} disabled={isLoading || !form.name} className="btn-primary">
              {isLoading ? 'Creando...' : 'Crear'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
