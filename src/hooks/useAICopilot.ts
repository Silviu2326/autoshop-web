import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../utils/api'
import { useState } from 'react'

interface AIChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  functionName?: string
  createdAt: string
}

export function useAICopilot() {
  const queryClient = useQueryClient()
  const [streamingMessage, setStreamingMessage] = useState('')

  const { data: history } = useQuery({
    queryKey: ['ai-copilot-history'],
    queryFn: async () => {
      const res = await api.get('/ai-copilot/history')
      return res.data.history as AIChatMessage[]
    },
  })

  const chatMutation = useMutation({
    mutationFn: async (message: string) => {
      const res = await api.post('/ai-copilot/chat', { message })
      return res.data as { response: string }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ai-copilot-history'] }),
  })

  const diagnoseMutation = useMutation({
    mutationFn: async ({ description, vehicleId }: { description: string; vehicleId: string }) => {
      const res = await api.post('/ai-copilot/diagnose', { description, vehicleId })
      return res.data as { response: string }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ai-copilot-history'] }),
  })

  const generateDescriptionMutation = useMutation({
    mutationFn: async ({ vehicleId, customerNotes }: { vehicleId: string; customerNotes: string }) => {
      const res = await api.post('/ai-copilot/generate-description', { vehicleId, customerNotes })
      return res.data as { response: string }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ai-copilot-history'] }),
  })

  const recommendMaintenanceMutation = useMutation({
    mutationFn: async ({ vehicleId }: { vehicleId: string }) => {
      const res = await api.post('/ai-copilot/recommend-maintenance', { vehicleId })
      return res.data as { response: string }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ai-copilot-history'] }),
  })

  const generateResponseMutation = useMutation({
    mutationFn: async ({ workOrderId, tone }: { workOrderId: string; tone: 'professional' | 'friendly' | 'urgent' }) => {
      const res = await api.post('/ai-copilot/generate-response', { workOrderId, tone })
      return res.data as { response: string }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ai-copilot-history'] }),
  })

  // Simulate streaming by revealing characters one by one
  const streamResponse = async (text: string, speed: number = 12) => {
    setStreamingMessage('')
    for (let i = 0; i <= text.length; i++) {
      setStreamingMessage(text.slice(0, i))
      await new Promise((r) => setTimeout(r, speed))
    }
    setStreamingMessage('')
  }

  return {
    history,
    streamingMessage,
    chatMutation,
    diagnoseMutation,
    generateDescriptionMutation,
    recommendMaintenanceMutation,
    generateResponseMutation,
    streamResponse,
  }
}
