import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../utils/api'

export interface ServicePattern {
  id: string
  tenantId: string
  make: string
  model: string
  yearStart: number | null
  yearEnd: number | null
  serviceType: string
  avgIntervalMiles: number | null
  avgIntervalDays: number | null
  sampleSize: number
  minIntervalMiles: number | null
  maxIntervalMiles: number | null
  stddevIntervalMiles: string | null
  stddevIntervalDays: string | null
  lastCalculatedAt: string
  createdAt: string
  updatedAt: string
}

export interface PredictiveAlertSettings {
  id: string
  tenantId: string
  mileageThreshold: number
  daysThreshold: number
  oilChangeInterval: number
  brakePadInterval: number
  tireRotationInterval: number
  transmissionFlushInterval: number
  timingBeltInterval: number
  airFilterInterval: number
  fuelFilterInterval: number
  sparkPlugInterval: number
  coolantFlushInterval: number
  brakeFluidInterval: number
  useLocalPatterns: boolean
  obdMonitoringEnabled: boolean
  createdAt: string
  updatedAt: string
}

export function useServicePatterns() {
  return useQuery<ServicePattern[]>({
    queryKey: ['service-patterns'],
    queryFn: async () => {
      const res = await api.get('/predictive-maintenance/patterns/patterns')
      return res.data.patterns
    },
  })
}

export function useVehiclePatterns(make: string, model: string) {
  return useQuery<ServicePattern[]>({
    queryKey: ['vehicle-patterns', make, model],
    queryFn: async () => {
      const res = await api.get(`/predictive-maintenance/patterns/patterns/${make}/${model}`)
      return res.data.patterns
    },
    enabled: !!make && !!model,
  })
}

export function useCalculatePatterns() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async () => {
      const res = await api.post('/predictive-maintenance/patterns/patterns/calculate')
      return res.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['service-patterns'] })
    },
  })
}

export function usePredictiveAlertSettings() {
  return useQuery<PredictiveAlertSettings>({
    queryKey: ['predictive-alert-settings'],
    queryFn: async () => {
      const res = await api.get('/predictive-maintenance/patterns/settings')
      return res.data.settings
    },
  })
}

export function useUpdatePredictiveAlertSettings() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (updates: Partial<PredictiveAlertSettings>) => {
      const res = await api.patch('/predictive-maintenance/patterns/settings', updates)
      return res.data.settings
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['predictive-alert-settings'] })
    },
  })
}
