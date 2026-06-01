import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../utils/api'

export interface Alert {
  id: string
  tenantId: string
  vehicleId: string
  alertType: 'mileage_based' | 'time_based' | 'pattern_based' | 'obd_code'
  title: string
  description: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  predictedService: string | null
  predictedCost: string | null
  recommendedActions: string[]
  status: 'active' | 'dismissed' | 'completed'
  triggeredAt: string
  completedAt: string | null
  odometerAtTrigger: number | null
  vehicle?: {
    id: string
    make: string
    model: string
    year: number
    licensePlate: string | null
    currentMileage: number | null
  }
  customer?: {
    id: string
    firstName: string
    lastName: string
    phone: string
  }
}

export function usePredictiveAlerts(status: string = 'active') {
  return useQuery({
    queryKey: ['predictive-alerts', status],
    queryFn: async () => {
      const res = await api.get(`/predictive-maintenance/alerts?status=${status}&limit=50`)
      return res.data.alerts as Alert[]
    },
  })
}

export function usePredictiveAlertDetail(id: string) {
  return useQuery({
    queryKey: ['predictive-alert', id],
    queryFn: async () => {
      const res = await api.get(`/predictive-maintenance/alerts/${id}`)
      return res.data.alert as Alert
    },
    enabled: !!id,
  })
}

export function useDismissAlert() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, reason }: { id: string; reason?: string }) => {
      const res = await api.post(`/predictive-maintenance/alerts/${id}/dismiss`, { reason })
      return res.data.alert
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['predictive-alerts'] })
    },
  })
}

export function useCompleteAlert() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await api.post(`/predictive-maintenance/alerts/${id}/complete`)
      return res.data.alert
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['predictive-alerts'] })
    },
  })
}

export function useGenerateAlerts() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async () => {
      const res = await api.post('/predictive-maintenance/generate')
      return res.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['predictive-alerts'] })
    },
  })
}

export function useVehicleAlerts(vehicleId: string) {
  return useQuery({
    queryKey: ['vehicle-alerts', vehicleId],
    queryFn: async () => {
      const res = await api.get(`/predictive-maintenance/vehicle/${vehicleId}`)
      return res.data
    },
    enabled: !!vehicleId,
  })
}
