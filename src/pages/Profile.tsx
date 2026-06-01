import { useAuthStore } from '../store/auth'
import { User, Mail, Phone, Shield, Building } from 'lucide-react'

export function ProfilePage() {
  const { user, tenant } = useAuthStore()

  const roleLabels: Record<string, string> = {
    owner: 'Dueño',
    admin: 'Administrador',
    mechanic: 'Mecánico',
    service_advisor: 'Asesor de Servicio',
    receptionist: 'Recepcionista',
    accountant: 'Contador',
    customer: 'Cliente',
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-h-md font-display text-white">Perfil</h1>
        <p className="text-sm text-sentry-on-dark-muted mt-1">Tu información personal y de taller</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-full bg-sentry-violet-deep flex items-center justify-center">
              <User className="h-8 w-8 text-sentry-lime" />
            </div>
            <div>
              <div className="text-lg font-bold text-white">{user?.firstName} {user?.lastName}</div>
              <div className="text-sm text-sentry-on-dark-muted">{roleLabels[user?.role || ''] || user?.role}</div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-sentry-on-dark-muted" />
              <div>
                <div className="text-xs text-sentry-on-dark-muted">Email</div>
                <div className="text-sm text-white">{user?.email}</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="h-4 w-4 text-sentry-on-dark-muted" />
              <div>
                <div className="text-xs text-sentry-on-dark-muted">Teléfono</div>
                <div className="text-sm text-white">No registrado</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Shield className="h-4 w-4 text-sentry-on-dark-muted" />
              <div>
                <div className="text-xs text-sentry-on-dark-muted">Rol</div>
                <div className="text-sm text-white">{roleLabels[user?.role || ''] || user?.role}</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Building className="h-4 w-4 text-sentry-on-dark-muted" />
              <div>
                <div className="text-xs text-sentry-on-dark-muted">Taller</div>
                <div className="text-sm text-white">{tenant?.name}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-sm font-bold uppercase tracking-button text-sentry-on-dark-muted mb-4">Seguridad</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-xs text-sentry-on-dark-muted mb-1">Contraseña actual</label>
              <input type="password" placeholder="••••••••" className="input-field" disabled />
            </div>
            <div>
              <label className="block text-xs text-sentry-on-dark-muted mb-1">Nueva contraseña</label>
              <input type="password" placeholder="••••••••" className="input-field" disabled />
            </div>
            <button className="btn-ghost w-full" disabled>
              Cambiar contraseña (próximamente)
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
