import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '../store/auth'
import { api } from '../utils/api'
import { Wrench, Eye, EyeOff } from 'lucide-react'

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [tenantSlug, setTenantSlug] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { setAuth } = useAuthStore()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await api.post('/auth/login', {
        email,
        password,
        tenantSlug,
      })

      const { token, refreshToken, user, tenant } = response.data
      setAuth(token, refreshToken, user, tenant)
    } catch (err: any) {
      setError(err.response?.data?.error || 'Error al iniciar sesión')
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
            AutoShop Pro
          </h2>
          <p className="mt-2 text-sm text-sentry-on-dark-muted">
            Sistema de Gestión para Talleres Mecánicos
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="rounded-md bg-sentry-pink/10 border border-sentry-pink/30 p-4">
              <p className="text-sm text-sentry-pink">{error}</p>
            </div>
          )}

          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <label htmlFor="tenant" className="sr-only">Taller (slug)</label>
              <input
                id="tenant"
                name="tenant"
                type="text"
                required
                value={tenantSlug}
                onChange={(e) => setTenantSlug(e.target.value)}
                className="appearance-none rounded-none rounded-t-md relative block w-full px-3 py-2 border border-sentry-hairline-violet bg-sentry-night placeholder-sentry-on-dark-muted text-white focus:outline-none focus:ring-sentry-violet focus:border-sentry-violet focus:z-10 sm:text-sm"
                placeholder="ID del taller (ej: mi-taller)"
              />
            </div>
            <div>
              <label htmlFor="email" className="sr-only">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-sentry-hairline-violet bg-sentry-night placeholder-sentry-on-dark-muted text-white focus:outline-none focus:ring-sentry-violet focus:border-sentry-violet focus:z-10 sm:text-sm"
                placeholder="Correo electrónico"
              />
            </div>
            <div className="relative">
              <label htmlFor="password" className="sr-only">Contraseña</label>
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="appearance-none rounded-none rounded-b-md relative block w-full px-3 py-2 border border-sentry-hairline-violet bg-sentry-night placeholder-sentry-on-dark-muted text-white focus:outline-none focus:ring-sentry-violet focus:border-sentry-violet focus:z-10 sm:text-sm"
                placeholder="Contraseña"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
              >
                {showPassword ? <EyeOff className="h-4 w-4 text-sentry-on-dark-muted" /> : <Eye className="h-4 w-4 text-sentry-on-dark-muted" />}
              </button>
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-sentry-bg-dark bg-sentry-lime hover:bg-sentry-lime/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sentry-lime disabled:opacity-50"
            >
              {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
            </button>
          </div>

          <div className="text-center">
            <Link to="/register" className="text-sm text-sentry-lime hover:text-sentry-lime/80">
              ¿No tienes cuenta? Regístrate
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
