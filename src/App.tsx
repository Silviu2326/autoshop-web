import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/auth'
import { Layout } from './components/Layout'
import { LandingPage } from './pages/Landing'
import { LoginPage } from './pages/Login'
import { RegisterPage } from './pages/Register'
import { DashboardPage } from './pages/Dashboard'
import { WorkOrdersPage } from './pages/WorkOrders'
import { CustomersPage } from './pages/Customers'
import { VehiclesPage } from './pages/Vehicles'
import { AppointmentsPage } from './pages/Appointments'
import { InventoryPage } from './pages/Inventory'
import { SettingsPage } from './pages/Settings'
import { CustomerDetailPage } from './pages/CustomerDetail'
import { ProfilePage } from './pages/Profile'

import { InvoicesPage } from './pages/Invoices'
import { ReportsPage } from './pages/Reports'
import { CustomerPortalPage } from './pages/CustomerPortal'
import { MechanicDashboardPage } from './pages/MechanicDashboard'
import { InspectionsPage } from './pages/Inspections'
import { MarketingPage } from './pages/Marketing'
import { PredictiveMaintenancePage } from './pages/PredictiveMaintenance'
import { WhatsAppChat } from './pages/WhatsAppChat'
import { Accounting } from './pages/Accounting'
import { AnalyticsPage } from './pages/Analytics'

function App() {
  const { isAuthenticated } = useAuthStore()

  return (
    <Routes>
      {!isAuthenticated ? (
        <>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="*" element={<Navigate to="/" />} />
        </>
      ) : (
        <Route element={<Layout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/work-orders" element={<WorkOrdersPage />} />
          <Route path="/customers" element={<CustomersPage />} />
          <Route path="/vehicles" element={<VehiclesPage />} />
          <Route path="/appointments" element={<AppointmentsPage />} />
          <Route path="/inventory" element={<InventoryPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/customers/:id" element={<CustomerDetailPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/invoices" element={<InvoicesPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/mechanic" element={<MechanicDashboardPage />} />
          <Route path="/inspections" element={<InspectionsPage />} />
          <Route path="/marketing" element={<MarketingPage />} />
          <Route path="/predictive-maintenance" element={<PredictiveMaintenancePage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/whatsapp" element={<WhatsAppChat />} />
          <Route path="/accounting" element={<Accounting />} />
          <Route path="/portal" element={<CustomerPortalPage />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Route>
      )}
    </Routes>
  )
}

export default App
