import { useQuery, useMutation } from '@tanstack/react-query'
import { api } from '../utils/api'

interface Damage {
  component: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  description: string
  estimatedCost: number
}

interface PhotoEstimate {
  id: string
  tenantId: string
  workOrderId: string | null
  customerId: string
  vehicleId: string | null
  photos: { url: string }[]
  analysis: {
    damages: Damage[]
    recommendations: string[]
    totalEstimate: number
    laborHours: number
    confidence: number
  }
  status: string
  totalEstimate: string
  approvedAt: string | null
  createdAt: string
}

export function usePhotoEstimate() {
  const { data: estimates } = useQuery({
    queryKey: ['photo-estimates'],
    queryFn: async () => {
      return [] as PhotoEstimate[]
    },
  })

  const analyzeMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const res = await api.post('/photo-estimate/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      return res.data as { analysis: PhotoEstimate['analysis']; estimateId: string }
    },
  })

  const generateMutation = useMutation({
    mutationFn: async (estimateId: string) => {
      const res = await api.post('/photo-estimate/generate', { estimateId })
      return res.data as { estimate: any; parts: any[] }
    },
  })

  const getEstimate = useMutation({
    mutationFn: async (estimateId: string) => {
      const res = await api.get(`/photo-estimate/${estimateId}`)
      return res.data as PhotoEstimate
    },
  })

  const approveEstimate = useMutation({
    mutationFn: async (estimateId: string) => {
      const res = await api.post(`/photo-estimate/${estimateId}/approve`)
      return res.data as PhotoEstimate
    },
  })

  const analyzePhotos = async (files: File[], vehicleId?: string) => {
    const formData = new FormData()
    files.forEach((f) => formData.append('photos', f))
    if (vehicleId) formData.append('vehicleId', vehicleId)
    return analyzeMutation.mutateAsync(formData)
  }

  const generateEstimate = async (payload: { customerId: string; vehicleId: string; photos: string[]; analysis: any }) => {
    const formData = new FormData()
    payload.photos.forEach(() => {
      // URL references only, server handles it
    })
    const res = await analyzeMutation.mutateAsync(formData)
    return generateMutation.mutateAsync(res.estimateId)
  }

  return {
    estimates,
    analyzePhotos,
    generateEstimate,
    getEstimate,
    approveEstimate,
    analyzePending: analyzeMutation.isPending,
    generatePending: generateMutation.isPending,
  }
}
