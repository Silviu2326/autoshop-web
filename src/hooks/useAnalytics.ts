import { useQuery } from '@tanstack/react-query'
import { api } from '../utils/api'

export interface RevenueForecast {
  projectedRevenue: number
  lowConfidence: number
  highConfidence: number
  avgMonthlyRevenue: number
  conversionRate: number
  seasonalityFactor: number
  appointmentCount: number
  breakdownByWeek: Array<{
    week: number
    weekStart: string
    weekEnd: string
    projectedRevenue: number
    lowConfidence: number
    highConfidence: number
    appointmentCount: number
  }>
  period: {
    month: number
    year: number
    start: string
    end: string
  }
}

export interface WorkloadDay {
  date: string
  dayOfWeek: number
  dayName: string
  isWorkingDay: boolean
  scheduledHours: number
  availableCapacity: number
  availableHours: number
  utilization: number
  appointmentCount: number
  woCount: number
  mechanicCount: number
  bayCount: number
  status: 'available' | 'loaded' | 'overloaded' | 'closed'
  recommendation?: string
}

export interface WorkloadForecast {
  dailyForecast: WorkloadDay[]
  summary: {
    totalScheduledHours: number
    totalAvailableCapacity: number
    avgUtilization: number
    overloadedDays: number
    underloadedDays: number
  }
}

export interface CapacityRecommendation {
  type: 'underload' | 'overload' | 'mechanic_efficiency'
  priority: 'high' | 'medium' | 'low'
  date: string | null
  dayName: string | null
  message: string
  suggestion: string
  availableHours?: number
  utilization?: number
  mechanicId?: string
  efficiency?: number
}

export interface CapacityOptimization {
  recommendations: CapacityRecommendation[]
  mechanicCount: number
  bayCount: number
  dailyWorkHours: number
  mechanicProductivity: Array<{
    mechanicId: string
    billableHours: number
    totalHours: number
    efficiency: number
  }>
}

export interface ShopPerformance {
  period: { start: string; end: string }
  workOrders: {
    total: number
    completed: number
    inProgress: number
    pending: number
  }
  revenue: {
    total: number
    profit: number
    avgOrderValue: number
    profitMargin: number
    changeFromPrev: number | null
  }
  customers: { total: number; new: number }
  vehicles: { total: number }
  efficiency: { avgRepairTimeHours: number }
  revenueByStatus: Record<string, number>
}

export function useRevenueForecast() {
  return useQuery<RevenueForecast>({
    queryKey: ['revenue-forecast'],
    queryFn: async () => {
      const res = await api.get('/analytics/revenue-forecast')
      return res.data
    },
  })
}

export function useWorkloadForecast() {
  return useQuery<WorkloadForecast>({
    queryKey: ['workload-forecast'],
    queryFn: async () => {
      const res = await api.get('/analytics/workload-forecast')
      return res.data
    },
  })
}

export function useCapacityOptimization() {
  return useQuery<CapacityOptimization>({
    queryKey: ['capacity-optimization'],
    queryFn: async () => {
      const res = await api.get('/analytics/capacity-optimization')
      return res.data
    },
  })
}

export function useShopPerformance() {
  return useQuery<ShopPerformance>({
    queryKey: ['shop-performance'],
    queryFn: async () => {
      const res = await api.get('/analytics/shop-performance')
      return res.data
    },
  })
}

export function useRevenueForecastHistory(limit = 12) {
  return useQuery({
    queryKey: ['revenue-forecast-history', limit],
    queryFn: async () => {
      const res = await api.get(`/analytics/revenue-forecast-history?limit=${limit}`)
      return res.data.forecasts
    },
  })
}

export function useWorkloadForecastHistory(days = 14) {
  return useQuery({
    queryKey: ['workload-forecast-history', days],
    queryFn: async () => {
      const res = await api.get(`/analytics/workload-forecast-history?days=${days}`)
      return res.data.forecasts
    },
  })
}
