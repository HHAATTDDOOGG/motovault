import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useMemo } from 'react'
import { supabase } from '@/lib/supabase'
import { queryKeys } from '@/lib/queryClient'
import { computeAllStatuses, groupByStatus } from '@/lib/maintenanceEngine'
import type { MaintenanceLog, MaintenanceType, IntervalOverride } from '@/types'
import type { Database } from '@/types/database'

type LogInsert = Database['public']['Tables']['maintenance_logs']['Insert']

// Maintenance Types
export function useMaintenanceTypes() {
  return useQuery({
    queryKey: queryKeys.maintenanceTypes.all,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('maintenance_types')
        .select('*')
        .order('category', { ascending: true })
      if (error) throw error
      return data as MaintenanceType[]
    },
    staleTime: 1000 * 60 * 60, // types rarely change
  })
}

// Maintenance Logs
export function useMaintenanceLogs(motorcycleId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.maintenanceLogs.all(motorcycleId ?? ''),
    queryFn: async () => {
      if (!motorcycleId) return []
      const { data, error } = await supabase
        .from('maintenance_logs')
        .select('*')
        .eq('motorcycle_id', motorcycleId)
        .order('performed_at', { ascending: false })
      if (error) throw error
      return data as MaintenanceLog[]
    },
    enabled: !!motorcycleId,
  })
}

// Interval Overrides
export function useIntervalOverrides(motorcycleId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.intervalOverrides.all(motorcycleId ?? ''),
    queryFn: async () => {
      if (!motorcycleId) return []
      const { data, error } = await supabase
        .from('maintenance_interval_overrides')
        .select('*')
        .eq('motorcycle_id', motorcycleId)
      if (error) throw error
      return data as IntervalOverride[]
    },
    enabled: !!motorcycleId,
  })
}

// Computed maintenance statuses
export function useMaintenanceStatuses(
  motorcycleId: string | undefined,
  currentOdo: number,
  motorcycleCreatedAt: string
) {
  const { data: types = [],    isLoading: typesLoading }    = useMaintenanceTypes()
  const { data: logs  = [],    isLoading: logsLoading  }    = useMaintenanceLogs(motorcycleId)
  const { data: overrides = [], isLoading: overridesLoading } = useIntervalOverrides(motorcycleId)

  const statuses = useMemo(() => {
    if (!motorcycleId || types.length === 0) return []

    // Group logs by type
    const logsByType: Record<string, MaintenanceLog[]> = {}
    for (const log of logs) {
      if (!logsByType[log.maintenance_type_id]) {
        logsByType[log.maintenance_type_id] = []
      }
      logsByType[log.maintenance_type_id].push(log)
    }

    // Map overrides by type
    const overridesByType: Record<string, IntervalOverride> = {}
    for (const o of overrides) {
      overridesByType[o.maintenance_type_id] = o
    }

    return computeAllStatuses(types, logsByType, currentOdo, overridesByType, motorcycleCreatedAt)
  }, [types, logs, overrides, currentOdo, motorcycleId, motorcycleCreatedAt])

  const grouped = useMemo(() => groupByStatus(statuses), [statuses])

  return {
    statuses,
    grouped,
    isLoading: typesLoading || logsLoading || overridesLoading,
  }
}

// Log a maintenance entry
export function useLogMaintenance() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (values: LogInsert) => {
      const { data, error } = await supabase
        .from('maintenance_logs')
        .insert(values)
        .select()
        .single()
      if (error) throw error
      return data as MaintenanceLog
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: queryKeys.maintenanceLogs.all(data.motorcycle_id) })
    },
  })
}

// Delete a maintenance log
export function useDeleteMaintenanceLog() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, motorcycleId }: { id: string; motorcycleId: string }) => {
      const { error } = await supabase
        .from('maintenance_logs')
        .delete()
        .eq('id', id)
      if (error) throw error
      return motorcycleId
    },
    onSuccess: (motorcycleId) => {
      qc.invalidateQueries({ queryKey: queryKeys.maintenanceLogs.all(motorcycleId) })
    },
  })
}

// Upsert an interval override
export function useUpsertIntervalOverride() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (values: {
      motorcycle_id: string
      maintenance_type_id: string
      interval_km: number | null
      interval_months: number | null
    }) => {
      const { data, error } = await supabase
        .from('maintenance_interval_overrides')
        .upsert(values, { onConflict: 'motorcycle_id,maintenance_type_id' })
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: queryKeys.intervalOverrides.all(data.motorcycle_id) })
    },
  })
}
