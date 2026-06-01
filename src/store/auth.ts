import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  role: string
}

interface Tenant {
  id: string
  name: string
  slug: string
}

interface AuthState {
  token: string | null
  refreshToken: string | null
  user: User | null
  tenant: Tenant | null
  isAuthenticated: boolean
  setAuth: (token: string, refreshToken: string | null, user: User, tenant: Tenant) => void
  setToken: (token: string, refreshToken: string | null) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      refreshToken: null,
      user: null,
      tenant: null,
      isAuthenticated: false,
      setAuth: (token, refreshToken, user, tenant) =>
        set({ token, refreshToken, user, tenant, isAuthenticated: true }),
      setToken: (token, refreshToken) =>
        set({ token, refreshToken }),
      logout: () =>
        set({ token: null, refreshToken: null, user: null, tenant: null, isAuthenticated: false }),
    }),
    {
      name: 'autoshop-auth',
    }
  )
)
