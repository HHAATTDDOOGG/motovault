import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useMemo } from 'react'
import { supabase } from '@/lib/supabase'
import { queryKeys } from '@/lib/queryClient'
import type { FuelLog, FuelStats, FuelLogWithKmL } from '@/types'
import type { Database } from '@/types/database'

type FuelInsert = Database['public']['Tables']['fuel_logs']['Insert']

export function useFuelLogs(motorcycleId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.fuelLogs.all(motorcycleId ?? ''),
    queryFn: async () => {
      if (!motorcycleId) return []
      const { data, error } = await supabase
        .from('fuel_logs')
        .select('*')
        .eq('motorcycle_id', motorcycleId)
        .order('odo', { ascending: true })
      if (error) throw error
      return data as FuelLog[]
    },
    enabled: !!motorcycleId,
  })
}

export function useFuelStats(motorcycleId: string | undefined): { stats: FuelStats; logsWithKmL: FuelLogWithKmL[] } {
  const { data: logs = [] } = useFuelLogs(motorcycleId)

  return useMemo(() => {
    // Compute km/L for each fill-up (needs previous odo)
    const sorted = [...logs].sort((a, b) => a.odo - b.odo)

    const logsWithKmL: FuelLogWithKmL[] = sorted.map((log, idx) => {
      if (idx === 0) return { ...log, kmL: null, kmDriven: null }
      const prev = sorted[idx - 1]
      const kmDriven = log.odo - prev.odo
      const kmL = log.liters > 0 ? kmDriven / log.liters : null
      return { ...log, kmL, kmDriven }
    })

    const validKmLs = logsWithKmL.map(l => l.kmL).filter((v): v is number => v !== null && v > 0)

    const lastKmL = validKmLs.at(-1) ?? null
    const bestKmL = validKmLs.length > 0 ? Math.max(...validKmLs) : null
    const avgKmL  = validKmLs.length > 0
      ? validKmLs.reduce((s, v) => s + v, 0) / validKmLs.length
      : null

    const totalSpent  = logs.reduce((s, l) => s + (l.cost ?? 0), 0)
    const totalLiters = logs.reduce((s, l) => s + l.liters, 0)

    return {
      stats: {
        lastKmL,
        bestKmL,
        avgKmL,
        totalSpent,
        totalLiters,
        fillUpCount: logs.length,
      },
      logsWithKmL: [...logsWithKmL].reverse(),
    }
  }, [logs])
}

export function useLogFuel() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (values: FuelInsert) => {
      const { data, error } = await supabase
        .from('fuel_logs')
        .insert(values)
        .select()
        .single()
      if (error) throw error
      return data as FuelLog
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: queryKeys.fuelLogs.all(data.motorcycle_id) })
    },
  })
}

export function useDeleteFuelLog() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, motorcycleId }: { id: string; motorcycleId: string }) => {
      const { error } = await supabase.from('fuel_logs').delete().eq('id', id)
      if (error) throw error
      return motorcycleId
    },
    onSuccess: (motorcycleId) => {
      qc.invalidateQueries({ queryKey: queryKeys.fuelLogs.all(motorcycleId) })
    },
  })
}
