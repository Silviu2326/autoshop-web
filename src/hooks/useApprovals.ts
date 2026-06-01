import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../utils/api'

export function useApprovalWorkflows() {
  return useQuery({
    queryKey: ['approval-workflows'],
    queryFn: async () => {
      const res = await api.get('/approvals/workflows')
      return res.data.data || []
    },
  })
}

export function useApprovalRequests(status?: string, scope?: string) {
  return useQuery({
    queryKey: ['approval-requests', status, scope],
    queryFn: async () => {
      const res = await api.get('/approvals/requests', { params: { status, scope } })
      return res.data.data || []
    },
  })
}

export function useApprovalStats() {
  return useQuery({
    queryKey: ['approval-stats'],
    queryFn: async () => {
      const res = await api.get('/approvals/stats')
      return res.data
    },
  })
}

export function useCreateWorkflow() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (data: any) => {
      const res = await api.post('/approvals/workflows', data)
      return res.data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['approval-workflows'] }),
  })
}

export function useUpdateWorkflow() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const res = await api.patch(`/approvals/workflows/${id}`, data)
      return res.data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['approval-workflows'] }),
  })
}

export function useDeleteWorkflow() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await api.delete(`/approvals/workflows/${id}`)
      return res.data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['approval-workflows'] }),
  })
}

export function useApproveRequest() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, notes }: { id: string; notes?: string }) => {
      const res = await api.post(`/approvals/requests/${id}/approve`, { notes })
      return res.data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['approval-requests'] })
      qc.invalidateQueries({ queryKey: ['approval-stats'] })
    },
  })
}

export function useRejectRequest() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, reason }: { id: string; reason: string }) => {
      const res = await api.post(`/approvals/requests/${id}/reject`, { reason })
      return res.data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['approval-requests'] })
      qc.invalidateQueries({ queryKey: ['approval-stats'] })
    },
  })
}

export function useCreateApprovalRequest() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (data: any) => {
      const res = await api.post('/approvals/requests', data)
      return res.data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['approval-requests'] }),
  })
}
