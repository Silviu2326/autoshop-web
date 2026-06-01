import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '../store/auth'
import { api } from '../utils/api'
import { Wrench, Eye, EyeOff } from 'lucide-react'

export function RegisterPage() {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    tenantName: '',
    tenantSlug: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { setAuth } = useAuthStore()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await api.post('/auth/register', form)
      const { token, refreshToken, user, tenant } = response.data
      setAuth(token, refreshToken, user, tenant)
    } catch (err: any) {
      setError(err.response?.data?.error || 'Error al registrar')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-sentry-canvas py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 bg-sentry-lime rounded-lg flex items-center justify-center">
            <Wrench className="h-8 w-8 text-sentry-bg-dark" />
          </div>
          <h2 className="mt-6 text-3xl font-extrabold text-white">
            Crear Taller
          </h2>
          <p className="mt-2 text-sm text-sentry-on-dark-muted">
            Registra tu taller y comienza a gestionar
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="rounded-md bg-sentry-pink/10 border border-sentry-pink/30 p-4">
              <p className="text-sm text-sentry-pink">{error}</p>
            </div>
          )}

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-sentry-on-dark-muted">Nombre</label>
                <input
                  type="text"
                  required
                  value={form.firstName}
                  onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                  className="mt-1 block w-full rounded-md border-sentry-hairline-violet bg-sentry-night text-white placeholder-sentry-on-dark-muted shadow-sm focus:border-sentry-violet focus:ring-sentry-violet sm:text-sm px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-sentry-on-dark-muted">Apellido</label>
                <input
                  type="text"
                  required
                  value={form.lastName}
                  onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                  className="mt-1 block w-full rounded-md border-sentry-hairline-violet bg-sentry-night text-white placeholder-sentry-on-dark-muted shadow-sm focus:border-sentry-violet focus:ring-sentry-violet sm:text-sm px-3 py-2"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-sentry-on-dark-muted">Correo electrónico</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="mt-1 block w-full rounded-md border-sentry-hairline-violet bg-sentry-night text-white placeholder-sentry-on-dark-muted shadow-sm focus:border-sentry-violet focus:ring-sentry-violet sm:text-sm px-3 py-2"
              />
            </div>

            <div className="relative">
              <label className="block text-sm font-medium text-sentry-on-dark-muted">Contraseña</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="mt-1 block w-full rounded-md border-sentry-hairline-violet bg-sentry-night text-white placeholder-sentry-on-dark-muted shadow-sm focus:border-sentry-violet focus:ring-sentry-violet sm:text-sm px-3 py-2 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 mt-1 pr-3 flex items-center"
                >
                  {showPassword ? <EyeOff className="h-4 w-4 text-sentry-on-dark-muted" /> : <Eye className="h-4 w-4 text-sentry-on-dark-muted" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-sentry-on-dark-muted">Nombre del Taller</label>
              <input
                type="text"
                required
                value={form.tenantName}
                onChange={(e) => setForm({ ...form, tenantName: e.target.value })}
                className="mt-1 block w-full rounded-md border-sentry-hairline-violet bg-sentry-night text-white placeholder-sentry-on-dark-muted shadow-sm focus:border-sentry-violet focus:ring-sentry-violet sm:text-sm px-3 py-2"
                placeholder="Ej: Taller El Mecánico"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-sentry-on-dark-muted">ID del Taller (slug)</label>
              <input
                type="text"
                required
                value={form.tenantSlug}
                onChange={(e) => setForm({ ...form, tenantSlug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })}
                className="mt-1 block w-full rounded-md border-sentry-hairline-violet bg-sentry-night text-white placeholder-sentry-on-dark-muted shadow-sm focus:border-sentry-violet focus:ring-sentry-violet sm:text-sm px-3 py-2"
                placeholder="ej: taller-mecanico"
              />
              <p className="mt-1 text-xs text-sentry-on-dark-muted">Usa solo letras minúsculas, números y guiones</p>
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-sentry-bg-dark bg-sentry-lime hover:bg-sentry-lime/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sentry-lime disabled:opacity-50"
            >
              {loading ? 'Creando...' : 'Crear Cuenta'}
            </button>
          </div>

          <div className="text-center">
            <Link to="/login" className="text-sm text-sentry-lime hover:text-sentry-lime/80">
              ¿Ya tienes cuenta? Inicia sesión
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
