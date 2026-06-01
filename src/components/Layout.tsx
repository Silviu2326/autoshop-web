import { Link, useLocation, Outlet } from 'react-router-dom'
import { useAuthStore } from '../store/auth'
import { usePushNotifications } from '../hooks/usePushNotifications'
import {
  LayoutDashboard,
  Wrench,
  Users,
  Car,
  Calendar,
  Package,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  FileText,
  BarChart3,
  UserCog,
  User,
  ClipboardList,
  Megaphone,
  Sparkles,
  TrendingUp,
  AlertTriangle,
  MessageCircle,
  Wallet,
} from 'lucide-react'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '../utils/api'
import { AICopilotPanel } from './AICopilotPanel'

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Órdenes', href: '/work-orders', icon: Wrench },
  { name: 'Clientes', href: '/customers', icon: Users },
  { name: 'Vehículos', href: '/vehicles', icon: Car },
  { name: 'Citas', href: '/appointments', icon: Calendar },
  { name: 'Inventario', href: '/inventory', icon: Package },
  { name: 'Facturas', href: '/invoices', icon: FileText },
  { name: 'Reportes', href: '/reports', icon: BarChart3 },
  { name: 'Analítica', href: '/analytics', icon: TrendingUp },
  { name: 'Inspecciones', href: '/inspections', icon: ClipboardList },
  { name: 'Mantenimiento Predictivo', href: '/predictive-maintenance', icon: AlertTriangle },
  { name: 'WhatsApp', href: '/whatsapp', icon: MessageCircle },
  { name: 'Contabilidad', href: '/accounting', icon: Wallet },
  { name: 'Mecánico', href: '/mechanic', icon: UserCog },
  { name: 'Marketing', href: '/marketing', icon: Megaphone },
  { name: 'Configuración', href: '/settings', icon: Settings },
]

export function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const { user, tenant, logout } = useAuthStore()
  const location = useLocation()

  // Initialize push notifications
  usePushNotifications()

  const [aiOpen, setAiOpen] = useState(false)

  const { data: notifCount } = useQuery({
    queryKey: ['notifications-count'],
    queryFn: async () => {
      const res = await api.get('/notifications/count')
      return res.data
    },
    refetchInterval: 30000,
  })

  const { data: notifications } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const res = await api.get('/notifications?limit=10')
      return res.data
    },
    enabled: notifOpen,
  })

  const unreadCount = notifCount?.unreadCount || 0

  return (
    <div className="h-screen flex overflow-hidden bg-sentry-canvas">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Notifications overlay */}
      {notifOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50"
          onClick={() => setNotifOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-sentry-night text-sentry-on-dark transform transition-transform lg:translate-x-0 lg:static lg:inset-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between h-16 px-4 bg-sentry-canvas border-b border-sentry-hairline-violet">
          <span className="text-xl font-bold tracking-tight">🔧 <span className="text-sentry-lime">AutoShop</span> Pro</span>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-2 rounded-md text-sentry-on-dark-muted hover:text-white"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <nav className="mt-5 px-2 space-y-1">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href
            return (
              <Link
                key={item.name}
                to={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`group flex items-center px-3 py-2.5 text-sm font-medium rounded-md transition-colors ${
                  isActive
                    ? 'bg-sentry-violet-deep text-white'
                    : 'text-sentry-on-dark-muted hover:bg-sentry-on-dark-faint hover:text-white'
                }`}
              >
                <item.icon className="mr-3 h-5 w-5 flex-shrink-0" />
                {item.name}
              </Link>
            )
          })}
        </nav>

        <div className="absolute bottom-0 w-full border-t border-sentry-hairline-violet">
          <div className="px-4 py-3">
            <p className="text-sm font-medium text-white">{user?.firstName} {user?.lastName}</p>
            <p className="text-xs text-sentry-on-dark-muted">{tenant?.name}</p>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center px-4 py-3 text-sm font-medium text-sentry-on-dark-muted hover:bg-sentry-on-dark-faint hover:text-white transition-colors"
          >
            <LogOut className="mr-3 h-5 w-5" />
            Cerrar Sesión
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top header */}
        <header className="flex items-center justify-between h-16 bg-sentry-canvas border-b border-sentry-hairline-violet px-4 lg:px-8">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-md text-sentry-on-dark-muted hover:text-white"
          >
            <Menu className="h-6 w-6" />
          </button>

          <div className="flex items-center space-x-4">
            <button
              onClick={() => setAiOpen(!aiOpen)}
              className={`p-2 rounded-full relative ${aiOpen ? 'text-sentry-lime bg-sentry-violet-deep/40' : 'text-sentry-on-dark-muted hover:text-white'}`}
              title="AI Copilot"
            >
              <Sparkles className="h-6 w-6" />
            </button>
            <Link
              to="/profile"
              className="p-2 rounded-full text-sentry-on-dark-muted hover:text-white"
              title="Perfil"
            >
              <User className="h-6 w-6" />
            </Link>
            <button
              onClick={() => setNotifOpen(!notifOpen)}
              className="p-2 rounded-full text-sentry-on-dark-muted hover:text-white relative"
            >
              <Bell className="h-6 w-6" />
              {unreadCount > 0 && (
                <span className="absolute top-0 right-0 block h-5 w-5 rounded-full bg-sentry-pink text-white text-xs flex items-center justify-center ring-2 ring-sentry-canvas">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* AI Copilot Panel */}
        <AICopilotPanel isOpen={aiOpen} onClose={() => setAiOpen(false)} />

        {/* Notifications panel */}
        {notifOpen && (
          <div className="absolute right-4 top-16 z-50 w-80 card max-h-[400px] overflow-y-auto">
            <div className="p-4 border-b border-sentry-hairline-violet">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white">Notificaciones</h3>
                {unreadCount > 0 && (
                  <button
                    onClick={async () => {
                      await api.post('/notifications/read-all')
                    }}
                    className="text-xs text-sentry-lime hover:underline"
                  >
                    Marcar todas leídas
                  </button>
                )}
              </div>
            </div>
            <div className="divide-y divide-sentry-hairline-violet">
              {(notifications?.notifications || []).length === 0 ? (
                <div className="p-4 text-sm text-sentry-on-dark-muted text-center">
                  Sin notificaciones
                </div>
              ) : (
                notifications?.notifications.map((n: any) => (
                  <div
                    key={n.id}
                    className={`p-4 hover:bg-sentry-on-dark-faint/20 cursor-pointer transition-colors ${
                      !n.isRead ? 'bg-sentry-violet-deep/20' : ''
                    }`}
                    onClick={async () => {
                      if (!n.isRead) {
                        await api.post(`/notifications/${n.id}/read`)
                      }
                    }}
                  >
                    <div className="text-sm font-medium text-white">{n.title}</div>
                    <div className="text-xs text-sentry-on-dark-muted mt-1">{n.content}</div>
                    <div className="text-xs text-sentry-on-dark-faint mt-1">
                      {new Date(n.createdAt).toLocaleTimeString()}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Page content */}
        <main className="flex-1 overflow-auto p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
