import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { queryKeys } from '@/lib/queryClient'
import type { Motorcycle } from '@/types'
import type { Database } from '@/types/database'

type MotorcycleInsert = Database['public']['Tables']['motorcycles']['Insert']
type MotorcycleUpdate = Database['public']['Tables']['motorcycles']['Update']

export function useMotorcycles(userId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.motorcycles.all,
    queryFn: async () => {
      if (!userId) return []
      const { data, error } = await supabase
        .from('motorcycles')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: true })
      if (error) throw error
      return data as Motorcycle[]
    },
    enabled: !!userId,
  })
}

export function useMotorcycle(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.motorcycles.detail(id ?? ''),
    queryFn: async () => {
      if (!id) return null
      const { data, error } = await supabase
        .from('motorcycles')
        .select('*')
        .eq('id', id)
        .single()
      if (error) throw error
      return data as Motorcycle
    },
    enabled: !!id,
  })
}

export function useCreateMotorcycle() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (values: Omit<MotorcycleInsert, 'user_id'>) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')
      const { data, error } = await supabase
        .from('motorcycles')
        .insert({ ...values, user_id: user.id })
        .select()
        .single()
      if (error) throw error
      return data as Motorcycle
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.motorcycles.all })
    },
  })
}

export function useUpdateMotorcycle() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...values }: MotorcycleUpdate & { id: string }) => {
      const { data, error } = await supabase
        .from('motorcycles')
        .update(values)
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return data as Motorcycle
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: queryKeys.motorcycles.all })
      qc.invalidateQueries({ queryKey: queryKeys.motorcycles.detail(data.id) })
    },
  })
}

export function useUpdateOdometer() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, odo }: { id: string; odo: number }) => {
      const { data, error } = await supabase
        .from('motorcycles')
        .update({ current_odo: odo })
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return data as Motorcycle
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: queryKeys.motorcycles.all })
      qc.invalidateQueries({ queryKey: queryKeys.motorcycles.detail(data.id) })
    },
  })
}

export function useDeleteMotorcycle() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('motorcycles')
        .delete()
        .eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.motorcycles.all })
    },
  })
}
