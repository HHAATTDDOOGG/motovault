import { useMemo } from 'react'
import { computeHealthScore } from '@/lib/healthScore'
import type { MaintenanceStatusItem } from '@/types'

export function useHealthScore(items: MaintenanceStatusItem[]) {
  return useMemo(() => computeHealthScore(items), [items])
}
