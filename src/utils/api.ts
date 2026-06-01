import axios from 'axios'
import { useAuthStore } from '../store/auth'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor - add auth token
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor - handle errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const { response } = error

    // 401 Unauthorized - token expired or invalid
    if (response?.status === 401) {
      const authStore = useAuthStore.getState()
      // If we have a refresh token, try to refresh
      // For now, logout and redirect to login
      authStore.logout()
      window.location.href = '/login'
      return Promise.reject(new Error('Sesión expirada. Por favor inicia sesión nuevamente.'))
    }

    // 403 Forbidden - insufficient permissions
    if (response?.status === 403) {
      return Promise.reject(new Error('No tienes permisos para realizar esta acción.'))
    }

    // 404 Not Found
    if (response?.status === 404) {
      return Promise.reject(new Error('Recurso no encontrado.'))
    }

    // 422 Validation Error
    if (response?.status === 422) {
      const validationErrors = response.data?.errors
      if (validationErrors && Array.isArray(validationErrors)) {
        const errorMessage = validationErrors.map((e: any) => e.message).join(', ')
        return Promise.reject(new Error(errorMessage))
      }
      return Promise.reject(new Error(response.data?.error || 'Error de validación.'))
    }

    // 429 Rate Limited
    if (response?.status === 429) {
      return Promise.reject(new Error('Demasiadas solicitudes. Por favor espera un momento.'))
    }

    // 500+ Server errors
    if (response?.status >= 500) {
      return Promise.reject(new Error('Error del servidor. Por favor intenta más tarde.'))
    }

    // Network errors (no response)
    if (!response) {
      return Promise.reject(new Error('Error de conexión. Verifica tu internet.'))
    }

    // Default error
    const message = response?.data?.error || response?.data?.message || 'Ocurrió un error inesperado.'
    return Promise.reject(new Error(message))
  }
)
