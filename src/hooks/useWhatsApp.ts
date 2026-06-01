import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../utils/api'

export interface WhatsAppMessage {
  id: string
  tenantId: string
  customerId: string | null
  phoneNumber: string
  direction: 'inbound' | 'outbound'
  messageType: string
  content: string
  mediaUrl: string | null
  status: string
  externalId: string | null
  templateName: string | null
  contextMessageId: string | null
  workOrderId: string | null
  appointmentId: string | null
  invoiceId: string | null
  sentAt: string | null
  deliveredAt: string | null
  readAt: string | null
  failedAt: string | null
  errorMessage: string | null
  createdAt: string
  updatedAt: string
}

export interface WhatsAppConversation {
  phoneNumber: string
  customerId: string | null
  customerName: string
  lastMessageAt: string
  unreadCount: number
}

export interface WhatsAppTemplate {
  id: string
  tenantId: string
  name: string
  description: string | null
  category: string
  language: string
  body: string
  headerType: string | null
  headerContent: string | null
  footer: string | null
  buttons: Array<{ type: string; text: string; url?: string; phone?: string }>
  variables: string[]
  isActive: boolean
  approvedStatus: string
  providerTemplateId: string | null
  createdAt: string
  updatedAt: string
}

export interface WhatsAppSettings {
  id: string
  tenantId: string
  isEnabled: boolean
  provider: string
  phoneNumber: string | null
  apiKey: string | null
  apiSecret: string | null
  webhookUrl: string | null
  businessAccountId: string | null
  welcomeMessage: string
  autoReplyEnabled: boolean
  autoReplyMessage: string
  workingHoursStart: string
  workingHoursEnd: string
  workingDays: number[]
  createdAt: string
  updatedAt: string
}

export function useWhatsAppConversations() {
  return useQuery({
    queryKey: ['whatsapp', 'conversations'],
    queryFn: async () => {
      const { data } = await api.get('/whatsapp/conversations')
      return data.conversations as WhatsAppConversation[]
    },
  })
}

export function useWhatsAppMessages(phone?: string) {
  return useQuery({
    queryKey: ['whatsapp', 'messages', phone],
    queryFn: async () => {
      const { data } = await api.get('/whatsapp/messages', { params: { phone } })
      return data.messages as WhatsAppMessage[]
    },
    enabled: !!phone,
  })
}

export function useSendWhatsAppMessage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: {
      phoneNumber: string
      content: string
      messageType?: string
      mediaUrl?: string
      customerId?: string
      workOrderId?: string
      appointmentId?: string
      invoiceId?: string
    }) => {
      const { data } = await api.post('/whatsapp/send', payload)
      return data.message as WhatsAppMessage
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['whatsapp'] })
    },
  })
}

export function useWhatsAppTemplates() {
  return useQuery({
    queryKey: ['whatsapp', 'templates'],
    queryFn: async () => {
      const { data } = await api.get('/whatsapp/templates')
      return data.templates as WhatsAppTemplate[]
    },
  })
}

export function useCreateWhatsAppTemplate() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: {
      name: string
      description?: string
      category?: string
      language?: string
      body: string
      headerType?: string
      headerContent?: string
      footer?: string
      buttons?: Array<{ type: string; text: string; url?: string; phone?: string }>
      variables?: string[]
    }) => {
      const { data } = await api.post('/whatsapp/templates', payload)
      return data.template as WhatsAppTemplate
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['whatsapp', 'templates'] })
    },
  })
}

export function useWhatsAppSettings() {
  return useQuery({
    queryKey: ['whatsapp', 'settings'],
    queryFn: async () => {
      const { data } = await api.get('/whatsapp/settings')
      return data.settings as WhatsAppSettings
    },
  })
}

export function useUpdateWhatsAppSettings() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (updates: Partial<WhatsAppSettings>) => {
      const { data } = await api.patch('/whatsapp/settings', updates)
      return data.settings as WhatsAppSettings
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['whatsapp', 'settings'] })
    },
  })
}

export function useMarkMessageRead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.post(`/whatsapp/messages/${id}/read`)
      return data.message as WhatsAppMessage
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['whatsapp'] })
    },
  })
}
