import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../utils/api'

export interface TaxRecord {
  id: string
  tenantId: string
  periodStart: string
  periodEnd: string
  recordType: string
  totalRevenue: number
  totalTaxable: number
  totalTax: number
  totalExempt: number
  currency: string
  status: string
  jurisdiction: string | null
  taxRate: number
  notes: string | null
  filedAt: string | null
  filedBy: string | null
  documentUrl: string | null
  externalId: string | null
  createdAt: string
  updatedAt: string
}

export interface AccountingSummary {
  period: { start: string; end: string }
  revenue: number
  taxCollected: number
  laborCost: number
  partsCost: number
  grossProfit: number
  grossMargin: number
  invoiceCount: number
  workOrderCount: number
}

export function useTaxRecords(year?: number, type?: string) {
  return useQuery({
    queryKey: ['accounting', 'tax-records', year, type],
    queryFn: async () => {
      const { data } = await api.get('/accounting/tax-records', { params: { year, type } })
      return data.records as TaxRecord[]
    },
  })
}

export function useGenerateTaxRecord() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: {
      periodStart: string
      periodEnd: string
      recordType?: string
      jurisdiction?: string
      taxRate?: string
    }) => {
      const { data } = await api.post('/accounting/tax-records', payload)
      return data.record as TaxRecord
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounting', 'tax-records'] })
    },
  })
}

export function useAccountingSummary(startDate: string, endDate: string) {
  return useQuery({
    queryKey: ['accounting', 'summary', startDate, endDate],
    queryFn: async () => {
      const { data } = await api.get('/accounting/summary', { params: { startDate, endDate } })
      return data as AccountingSummary
    },
    enabled: !!startDate && !!endDate,
  })
}
