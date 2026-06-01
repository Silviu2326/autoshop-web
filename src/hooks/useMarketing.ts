import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../utils/api'

interface Campaign {
  id: string
  name: string
  type: 'sms' | 'email' | 'whatsapp'
  content: string
  status: string
  scheduledAt: string | null
  sentAt: string | null
  metrics: Record<string, any>
  createdAt: string
}

interface Lead {
  id: string
  customerId: string
  source: string
  status: string
  estimatedValue: string
  lastContact: string | null
  notes: string | null
  createdAt: string
  customer?: { firstName: string; lastName: string; phone: string }
}

interface LoyaltyConfig {
  id: string
  pointsPerDollar: string
  redemptionRate: string
  tiers: { name: string; minPoints: number; discount: number }[]
}

interface AutomationRule {
  id: string
  name: string
  trigger: string
  action: string
  conditions: Record<string, any>
  isActive: boolean
  createdAt: string
}

export function useMarketing() {
  const queryClient = useQueryClient()

  const { data: campaigns, isLoading: campaignsLoading } = useQuery({
    queryKey: ['marketing-campaigns'],
    queryFn: async () => {
      const res = await api.get('/marketing/campaigns')
      return res.data.data as Campaign[]
    },
  })

  const { data: leads, isLoading: leadsLoading } = useQuery({
    queryKey: ['marketing-leads'],
    queryFn: async () => {
      const res = await api.get('/marketing/leads')
      return res.data.data as Lead[]
    },
  })

  const { data: loyalty } = useQuery({
    queryKey: ['marketing-loyalty'],
    queryFn: async () => {
      const res = await api.get('/marketing/loyalty')
      return res.data as LoyaltyConfig | null
    },
  })

  const { data: automations, isLoading: automationsLoading } = useQuery({
    queryKey: ['marketing-automations'],
    queryFn: async () => {
      const res = await api.get('/marketing/automations')
      return res.data.data as AutomationRule[]
    },
  })

  const { data: analytics } = useQuery({
    queryKey: ['marketing-analytics'],
    queryFn: async () => {
      const res = await api.get('/marketing/analytics?days=30')
      return res.data as {
        analytics: any[]
        totals: { impressions: number; clicks: number; conversions: number; revenue: number }
      }
    },
  })

  const createCampaign = useMutation({
    mutationFn: async (body: { name: string; type: 'sms' | 'email' | 'whatsapp'; content: string; status?: string; scheduledAt?: string }) => {
      const res = await api.post('/marketing/campaigns', body)
      return res.data
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['marketing-campaigns'] }),
  })

  const sendCampaign = useMutation({
    mutationFn: async (id: string) => {
      const res = await api.post(`/marketing/campaigns/${id}/send`)
      return res.data
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['marketing-campaigns'] }),
  })

  const followUpLead = useMutation({
    mutationFn: async (id: string) => {
      const res = await api.post(`/marketing/leads/${id}/follow-up`)
      return res.data
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['marketing-leads'] }),
  })

  const saveLoyaltyConfig = useMutation({
    mutationFn: async (body: { pointsPerDollar: number; redemptionRate: number; tiers?: { name: string; minPoints: number; discount: number }[] }) => {
      const res = await api.post('/marketing/loyalty/config', body)
      return res.data
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['marketing-loyalty'] }),
  })

  const createAutomation = useMutation({
    mutationFn: async (body: { name: string; trigger: string; action: string; conditions?: Record<string, any> }) => {
      const res = await api.post('/marketing/automations', body)
      return res.data
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['marketing-automations'] }),
  })

  const toggleAutomation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const res = await api.patch(`/marketing/automations/${id}`, { isActive })
      return res.data
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['marketing-automations'] }),
  })

  const requestReview = useMutation({
    mutationFn: async (workOrderId: string) => {
      const res = await api.post('/marketing/reviews/request', { workOrderId })
      return res.data
    },
  })

  return {
    campaigns,
    leads,
    loyalty,
    automations,
    analytics,
    campaignsLoading,
    leadsLoading,
    automationsLoading,
    createCampaign,
    sendCampaign,
    followUpLead,
    saveLoyaltyConfig,
    createAutomation,
    toggleAutomation,
    requestReview,
  }
}
