import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../utils/api'

export function useMechanics(userId?: string) {
  return useQuery({
    queryKey: ['mechanics', userId],
    queryFn: async () => {
      const res = await api.get('/mechanics/skills', { params: { userId } })
      return res.data.data || []
    },
  })
}

export function useMechanicSkills(userId?: string) {
  return useQuery({
    queryKey: ['mechanic-skills', userId],
    queryFn: async () => {
      const res = await api.get('/mechanics/skills', { params: { userId } })
      return res.data.data || []
    },
  })
}

export function useTimeLogs(workOrderId?: string, scope?: string) {
  return useQuery({
    queryKey: ['mechanic-time-logs', workOrderId, scope],
    queryFn: async () => {
      const res = await api.get('/mechanics/time-logs', { params: { workOrderId, scope } })
      return res.data.data || []
    },
  })
}

export function useProductivity(period?: string, userId?: string) {
  return useQuery({
    queryKey: ['mechanic-productivity', period, userId],
    queryFn: async () => {
      const res = await api.get('/mechanics/productivity', { params: { period, userId } })
      return res.data.data || []
    },
  })
}

export function useAchievements(scope?: string) {
  return useQuery({
    queryKey: ['mechanic-achievements', scope],
    queryFn: async () => {
      const res = await api.get('/mechanics/achievements', { params: { scope } })
      return res.data.data || []
    },
  })
}

export function useLeaderboard(period?: string) {
  return useQuery({
    queryKey: ['mechanic-leaderboard', period],
    queryFn: async () => {
      const res = await api.get('/mechanics/leaderboard', { params: { period } })
      return res.data.data || []
    },
  })
}

export function useStartTimer() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (data: { workOrderId: string; workOrderItemId?: string; isBillable?: boolean; notes?: string }) => {
      const res = await api.post('/mechanics/time-logs', data)
      return res.data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mechanic-time-logs'] }),
  })
}

export function useStopTimer() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, notes }: { id: string; notes?: string }) => {
      const res = await api.patch(`/mechanics/time-logs/${id}/stop`, { notes })
      return res.data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mechanic-time-logs'] }),
  })
}

export function usePauseTimer() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, reason }: { id: string; reason?: string }) => {
      const res = await api.patch(`/mechanics/time-logs/${id}/pause`, { reason })
      return res.data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mechanic-time-logs'] }),
  })
}

export function useResumeTimer() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await api.patch(`/mechanics/time-logs/${id}/resume`)
      return res.data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mechanic-time-logs'] }),
  })
}

export function useAddSkill() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (data: any) => {
      const res = await api.post('/mechanics/skills', data)
      return res.data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mechanic-skills'] }),
  })
}

export function useDeleteSkill() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await api.delete(`/mechanics/skills/${id}`)
      return res.data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mechanic-skills'] }),
  })
}
