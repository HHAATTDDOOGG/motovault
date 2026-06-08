import type { Database } from './database'

export type Motorcycle = Database['public']['Tables']['motorcycles']['Row']
export type MaintenanceType = Database['public']['Tables']['maintenance_types']['Row']
export type MaintenanceLog = Database['public']['Tables']['maintenance_logs']['Row']
export type FuelLog = Database['public']['Tables']['fuel_logs']['Row']
export type Expense = Database['public']['Tables']['expenses']['Row']
export type IntervalOverride = Database['public']['Tables']['maintenance_interval_overrides']['Row']
export type PushSubscription = Database['public']['Tables']['push_subscriptions']['Row']

export type MaintenanceStatus = 'overdue' | 'due_soon' | 'healthy'

export interface MaintenanceStatusItem {
  type: MaintenanceType
  lastLog: MaintenanceLog | null
  status: MaintenanceStatus
  nextDueKm: number | null
  nextDueDate: string | null
  remainingKm: number | null
  remainingDays: number | null
  overdueKm: number | null
  overdueDays: number | null
  effectiveIntervalKm: number | null
  effectiveIntervalMonths: number | null
}

export interface HealthScore {
  score: number
  overdueCount: number
  dueSoonCount: number
  healthyCount: number
  totalCount: number
}

export interface FuelStats {
  lastKmL: number | null
  bestKmL: number | null
  avgKmL: number | null
  totalSpent: number
  totalLiters: number
  fillUpCount: number
}

export interface FuelLogWithKmL extends FuelLog {
  kmL: number | null
  kmDriven: number | null
}

export type FABAction = 'log_maintenance' | 'update_odometer' | 'fuel_log' | 'expense'

export interface MaintenanceCategoryFilter {
  label: string
  value: string
}

export const MAINTENANCE_CATEGORIES: MaintenanceCategoryFilter[] = [
  { label: 'All',        value: 'all' },
  { label: 'Engine',     value: 'Engine' },
  { label: 'CVT',        value: 'CVT' },
  { label: 'Brakes',     value: 'Brakes' },
  { label: 'Electrical', value: 'Electrical' },
  { label: 'Wheels',     value: 'Wheels' },
  { label: 'Suspension', value: 'Suspension' },
  { label: 'Drivetrain', value: 'Drivetrain' },
  { label: 'Controls',   value: 'Controls' },
  { label: 'Chassis',    value: 'Chassis' },
]
