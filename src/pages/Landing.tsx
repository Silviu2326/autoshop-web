import { Link } from 'react-router-dom'
import {
  Wrench, Users, Package, MessageCircle, FileText, BarChart3,
  Shield, Zap, ChevronRight, Menu, X
} from 'lucide-react'
import { useState } from 'react'

const M_STRIPE = (
  <div className="w-full h-1 flex">
    <div className="flex-1 bg-bmw-m-blue-light" />
    <div className="flex-1 bg-bmw-m-blue-dark" />
    <div className="flex-1 bg-bmw-m-red" />
  </div>
)

export function LandingPage() {
  const [mobileOpen, setMobileOpen] = useState(false)

  const features = [
    {
      icon: Wrench,
      title: 'ÓRDENES DE TRABAJO',
      desc: 'Crea, asigna y rastrea órdenes en tiempo real. Desde diagnóstico hasta entrega.',
    },
    {
      icon: Users,
      title: 'CRM INTEGRADO',
      desc: 'Historial completo de clientes, vehículos y servicios. Nunca pierdas un detalle.',
    },
    {
      icon: Package,
      title: 'INVENTARIO INTELIGENTE',
      desc: 'Control de stock en tiempo real. Alertas automáticas y gestión de proveedores.',
    },
    {
      icon: MessageCircle,
      title: 'WHATSAPP PRO',
      desc: 'Comunicación directa con clientes. Notificaciones automáticas de estado y citas.',
    },
    {
      icon: FileText,
      title: 'FACTURACIÓN Y CONTABILIDAD',
      desc: 'Genera facturas electrónicas, cotizaciones y reportes financieros al instante.',
    },
    {
      icon: BarChart3,
      title: 'ANALÍTICA AVANZADA',
      desc: 'Dashboards en vivo. Métricas de productividad, rentabilidad y eficiencia del taller.',
    },
  ]

  const specs = [
    { label: 'TALLERES ACTIVOS', value: '2,400+' },
    { label: 'ÓRDENES GESTIONADAS', value: '1.2M+' },
    { label: 'CLIENTES SATISFECHOS', value: '98%' },
    { label: 'TIEMPO DE RESPUESTA', value: '<2s' },
  ]

  return (
    <div className="min-h-screen bg-bmw-canvas text-bmw-ink font-bmw antialiased">
      {/* NAVBAR */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-bmw-canvas border-b border-bmw-hairline h-16">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10 h-full flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 flex flex-col">
              <div className="flex-1 bg-bmw-m-blue-light" />
              <div className="flex-1 bg-bmw-m-blue-dark" />
              <div className="flex-1 bg-bmw-m-red" />
            </div>
            <span className="text-lg font-bold tracking-wide">AUTOSHOP PRO</span>
          </div>

          <div className="hidden md:flex items-center gap-10">
            <a href="#features" className="text-sm text-bmw-body hover:text-white transition-colors tracking-wide">FUNCIONES</a>
            <a href="#specs" className="text-sm text-bmw-body hover:text-white transition-colors tracking-wide">ESPECIFICACIONES</a>
            <a href="#pricing" className="text-sm text-bmw-body hover:text-white transition-colors tracking-wide">PRECIOS</a>
          </div>

          <div className="hidden md:flex items-center gap-4">
            <Link
              to="/login"
              className="text-sm font-bold tracking-widest text-white border border-white px-6 py-3 hover:bg-white hover:text-black transition-colors"
            >
              INICIAR SESIÓN
            </Link>
            <Link
              to="/register"
              className="text-sm font-bold tracking-widest text-black bg-white px-6 py-3 hover:bg-bmw-body-strong transition-colors"
            >
              REGISTRARSE
            </Link>
          </div>

          <button className="md:hidden text-white" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden bg-bmw-canvas border-b border-bmw-hairline px-6 py-8 space-y-6">
            {M_STRIPE}
            <a href="#features" className="block text-lg text-bmw-body" onClick={() => setMobileOpen(false)}>FUNCIONES</a>
            <a href="#specs" className="block text-lg text-bmw-body" onClick={() => setMobileOpen(false)}>ESPECIFICACIONES</a>
            <a href="#pricing" className="block text-lg text-bmw-body" onClick={() => setMobileOpen(false)}>PRECIOS</a>
            <div className="pt-4 flex flex-col gap-4">
              <Link to="/login" className="text-center text-sm font-bold tracking-widest text-white border border-white px-6 py-3" onClick={() => setMobileOpen(false)}>
                INICIAR SESIÓN
              </Link>
              <Link to="/register" className="text-center text-sm font-bold tracking-widest text-black bg-white px-6 py-3" onClick={() => setMobileOpen(false)}>
                REGISTRARSE
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* HERO */}
      <section className="relative pt-16 min-h-screen flex items-center overflow-hidden">
        {/* Background gradient simulating garage/workshop atmosphere */}
        <div className="absolute inset-0 bg-gradient-to-br from-bmw-canvas via-bmw-surface-soft to-bmw-carbon-gray" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(28,105,212,0.15),_transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_rgba(226,39,24,0.08),_transparent_50%)]" />

        <div className="relative max-w-[1440px] mx-auto px-6 lg:px-10 py-24 lg:py-32 w-full">
          <div className="max-w-4xl">
            <div className="flex items-center gap-3 mb-8">
              {M_STRIPE}
              <div className="w-12" />
            </div>

            <h1 className="text-5xl md:text-7xl lg:text-[88px] font-black leading-none tracking-tight uppercase mb-6">
              EL PODER DE<br />
              TU TALLER.<br />
              <span className="text-bmw-body">DIGITALIZADO.</span>
            </h1>

            <p className="text-lg md:text-xl text-bmw-body font-light leading-relaxed max-w-2xl mb-12">
              El software de gestión para talleres mecánicos que combina precisión
              alemana con velocidad. Controla órdenes, clientes, inventario y
              facturación desde una sola plataforma.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 text-sm font-bold tracking-widest text-black bg-white px-8 py-4 hover:bg-bmw-body-strong transition-colors"
              >
                COMENZAR AHORA
                <ChevronRight size={18} />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 text-sm font-bold tracking-widest text-white border border-white px-8 py-4 hover:bg-white hover:text-black transition-colors"
              >
                INICIAR SESIÓN
              </Link>
            </div>
          </div>
        </div>

        {/* Decorative side element */}
        <div className="hidden lg:block absolute right-0 top-1/2 -translate-y-1/2 w-[400px] h-[600px] bg-gradient-to-l from-bmw-surface-card/50 to-transparent" />
      </section>

      {/* M STRIPE DIVIDER */}
      <div className="w-full h-1 flex">
        <div className="flex-1 bg-bmw-m-blue-light" />
        <div className="flex-1 bg-bmw-m-blue-dark" />
        <div className="flex-1 bg-bmw-m-red" />
      </div>

      {/* FEATURES */}
      <section id="features" className="py-24 lg:py-32">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
          <div className="mb-16">
            <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight mb-4">
              MOTORIZADO POR TECNOLOGÍA
            </h2>
            <p className="text-bmw-body text-lg font-light max-w-2xl">
              Cada módulo está diseñado para la velocidad y precisión que tu taller demanda.
              Sin adornos. Solo rendimiento.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div
                key={i}
                className="group bg-bmw-surface-card border border-bmw-hairline p-8 hover:border-bmw-body/30 transition-colors"
              >
                <f.icon size={32} className="text-bmw-m-blue-dark mb-6" strokeWidth={1.5} />
                <h3 className="text-lg font-bold tracking-widest uppercase mb-3">
                  {f.title}
                </h3>
                <p className="text-bmw-body text-sm font-light leading-relaxed">
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SPECS / STATS */}
      <section id="specs" className="py-24 lg:py-32 bg-bmw-surface-soft">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
          <div className="mb-16">
            <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight mb-4">
              ESPECIFICACIONES DE RENDIMIENTO
            </h2>
            <p className="text-bmw-body text-lg font-light max-w-2xl">
              Números que respaldan la experiencia. La plataforma que escala con tu taller.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-bmw-hairline">
            {specs.map((s, i) => (
              <div key={i} className="bg-bmw-surface-soft p-8 lg:p-10">
                <div className="text-4xl lg:text-5xl font-black text-white mb-2 tracking-tight">
                  {s.value}
                </div>
                <div className="text-xs font-bold tracking-widest uppercase text-bmw-muted">
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ADDITIONAL FEATURES BAND */}
      <section className="py-24 lg:py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-bmw-canvas via-bmw-surface-soft to-bmw-canvas" />
        <div className="relative max-w-[1440px] mx-auto px-6 lg:px-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-16 h-1 bg-bmw-m-blue-light" />
                <div className="w-16 h-1 bg-bmw-m-blue-dark" />
                <div className="w-16 h-1 bg-bmw-m-red" />
              </div>
              <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight mb-6">
                PREDICCIÓN DE MANTENIMIENTO
              </h2>
              <p className="text-bmw-body text-lg font-light leading-relaxed mb-8">
                Machine learning aplicado a tu taller. Predice fallas antes de que ocurran,
                programa mantenimientos preventivos y reduce el tiempo de inactividad de
                los vehículos en un 40%.
              </p>
              <div className="flex items-center gap-4 text-bmw-body-strong">
                <Shield size={24} className="text-bmw-m-blue-dark" />
                <span className="text-sm font-bold tracking-widest uppercase">99.9% Uptime garantizado</span>
              </div>
            </div>

            <div className="space-y-4">
              {[
                { icon: Zap, title: 'PORTAL DEL CLIENTE', desc: 'Tus clientes ven el estado de su vehículo en tiempo real.' },
                { icon: BarChart3, title: 'REPORTES AUTOMÁTICOS', desc: 'Envía reportes mensuales de servicio sin levantar un dedo.' },
                { icon: Shield, title: 'SEGURIDAD EMPRESARIAL', desc: 'Encriptación de grado bancario y cumplimiento fiscal integrado.' },
              ].map((item, i) => (
                <div key={i} className="bg-bmw-surface-card border border-bmw-hairline p-6 flex items-start gap-4 hover:border-bmw-body/30 transition-colors">
                  <item.icon size={24} className="text-bmw-m-red mt-1 flex-shrink-0" strokeWidth={1.5} />
                  <div>
                    <h4 className="text-sm font-bold tracking-widest uppercase mb-1">{item.title}</h4>
                    <p className="text-bmw-body text-sm font-light">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* PRICING / CTA BAND */}
      <section id="pricing" className="relative py-24 lg:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-bmw-carbon-gray via-bmw-canvas to-bmw-surface-soft" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(28,105,212,0.1),_transparent_60%)]" />

        <div className="relative max-w-[1440px] mx-auto px-6 lg:px-10 text-center">
          <h2 className="text-3xl md:text-6xl font-black uppercase tracking-tight mb-6">
            LISTO PARA ACELERAR
          </h2>
          <p className="text-bmw-body text-lg font-light max-w-2xl mx-auto mb-12">
            Únete a más de 2,400 talleres que ya operan a velocidad máxima.
            Prueba gratuita de 14 días. Sin tarjeta de crédito.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-4 mb-16">
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 text-sm font-bold tracking-widest text-black bg-white px-10 py-4 hover:bg-bmw-body-strong transition-colors"
            >
              INICIAR PRUEBA GRATIS
              <ChevronRight size={18} />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center justify-center gap-2 text-sm font-bold tracking-widest text-white border border-white px-10 py-4 hover:bg-white hover:text-black transition-colors"
            >
              ACCEDER A MI CUENTA
            </Link>
          </div>

          {M_STRIPE}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-bmw-canvas border-t border-bmw-hairline py-16">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-6 h-6 flex flex-col">
                  <div className="flex-1 bg-bmw-m-blue-light" />
                  <div className="flex-1 bg-bmw-m-blue-dark" />
                  <div className="flex-1 bg-bmw-m-red" />
                </div>
                <span className="text-sm font-bold tracking-wide">AUTOSHOP PRO</span>
              </div>
              <p className="text-bmw-muted text-sm font-light leading-relaxed">
                Software de gestión para talleres mecánicos. Diseñado con precisión,
                construido para la velocidad.
              </p>
            </div>

            <div>
              <h4 className="text-xs font-bold tracking-widest uppercase text-bmw-body-strong mb-6">Producto</h4>
              <ul className="space-y-3">
                {['Órdenes de Trabajo', 'CRM', 'Inventario', 'Facturación', 'Analítica'].map(item => (
                  <li key={item}><a href="#features" className="text-bmw-muted text-sm hover:text-white transition-colors">{item}</a></li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold tracking-widest uppercase text-bmw-body-strong mb-6">Empresa</h4>
              <ul className="space-y-3">
                {['Sobre Nosotros', 'Blog', 'Carreras', 'Contacto'].map(item => (
                  <li key={item}><span className="text-bmw-muted text-sm">{item}</span></li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold tracking-widest uppercase text-bmw-body-strong mb-6">Legal</h4>
              <ul className="space-y-3">
                {['Términos de Servicio', 'Política de Privacidad', 'Seguridad'].map(item => (
                  <li key={item}><span className="text-bmw-muted text-sm">{item}</span></li>
                ))}
              </ul>
            </div>
          </div>

          <div className="border-t border-bmw-hairline pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-bmw-muted text-xs">
              © 2024 AutoShop Pro. Todos los derechos reservados.
            </p>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 flex flex-col">
                <div className="flex-1 bg-bmw-m-blue-light" />
                <div className="flex-1 bg-bmw-m-blue-dark" />
                <div className="flex-1 bg-bmw-m-red" />
              </div>
              <span className="text-bmw-muted text-xs tracking-wide">PRECISION ENGINEERED</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
