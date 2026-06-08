import { addMonths, differenceInDays, parseISO, isAfter, isBefore } from 'date-fns'
import type {
  MaintenanceType,
  MaintenanceLog,
  IntervalOverride,
  MaintenanceStatus,
  MaintenanceStatusItem,
} from '@/types'

const DUE_SOON_KM = 500
const DUE_SOON_DAYS = 30

export function computeMaintenanceStatus(
  type: MaintenanceType,
  logs: MaintenanceLog[],
  currentOdo: number,
  override: IntervalOverride | undefined,
  motorcycleCreatedAt: string
): MaintenanceStatusItem {
  // Use override intervals if present, else fall back to defaults
  const effectiveIntervalKm     = override?.interval_km     ?? type.interval_km
  const effectiveIntervalMonths = override?.interval_months ?? type.interval_months

  // Find the most recent log for this type
  const sortedLogs = [...logs].sort(
    (a, b) => new Date(b.performed_at).getTime() - new Date(a.performed_at).getTime()
  )
  const lastLog = sortedLogs[0] ?? null

  // Baseline: last service date and odometer
  const baseOdo  = lastLog?.odo ?? 0
  const baseDate = lastLog?.performed_at
    ? parseISO(lastLog.performed_at)
    : parseISO(motorcycleCreatedAt)

  // Compute next due km
  let nextDueKm: number | null = null
  let remainingKm: number | null = null
  let overdueKm: number | null = null

  if (effectiveIntervalKm !== null) {
    nextDueKm    = baseOdo + effectiveIntervalKm
    remainingKm  = nextDueKm - currentOdo
    overdueKm    = remainingKm < 0 ? Math.abs(remainingKm) : null
  }

  // Compute next due date
  let nextDueDate: string | null = null
  let remainingDays: number | null = null
  let overdueDays: number | null = null

  if (effectiveIntervalMonths !== null) {
    const nextDate = addMonths(baseDate, effectiveIntervalMonths)
    nextDueDate    = nextDate.toISOString()
    const today    = new Date()
    remainingDays  = differenceInDays(nextDate, today)
    overdueDays    = remainingDays < 0 ? Math.abs(remainingDays) : null
  }

  // Determine status
  const status = determineStatus(
    remainingKm,
    remainingDays,
    overdueKm,
    overdueDays
  )

  return {
    type,
    lastLog,
    status,
    nextDueKm,
    nextDueDate,
    remainingKm,
    remainingDays,
    overdueKm,
    overdueDays,
    effectiveIntervalKm,
    effectiveIntervalMonths,
  }
}

function determineStatus(
  remainingKm: number | null,
  remainingDays: number | null,
  overdueKm: number | null,
  overdueDays: number | null
): MaintenanceStatus {
  // Any overdue condition → overdue
  if (overdueKm !== null && overdueKm > 0) return 'overdue'
  if (overdueDays !== null && overdueDays > 0) return 'overdue'

  // Due soon checks
  if (remainingKm !== null && remainingKm <= DUE_SOON_KM) return 'due_soon'
  if (remainingDays !== null && remainingDays <= DUE_SOON_DAYS) return 'due_soon'

  return 'healthy'
}

export function computeAllStatuses(
  types: MaintenanceType[],
  logsByType: Record<string, MaintenanceLog[]>,
  currentOdo: number,
  overridesByType: Record<string, IntervalOverride>,
  motorcycleCreatedAt: string
): MaintenanceStatusItem[] {
  return types.map(type =>
    computeMaintenanceStatus(
      type,
      logsByType[type.id] ?? [],
      currentOdo,
      overridesByType[type.id],
      motorcycleCreatedAt
    )
  )
}

export function groupByStatus(items: MaintenanceStatusItem[]) {
  return {
    overdue:  items.filter(i => i.status === 'overdue'),
    dueSoon:  items.filter(i => i.status === 'due_soon'),
    healthy:  items.filter(i => i.status === 'healthy'),
  }
}

export function formatRemainingKm(item: MaintenanceStatusItem): string {
  if (item.overdueKm !== null)   return `${item.overdueKm.toLocaleString()} km overdue`
  if (item.remainingKm !== null) return `${item.remainingKm.toLocaleString()} km remaining`
  return ''
}

export function formatRemainingDays(item: MaintenanceStatusItem): string {
  if (item.overdueDays !== null)   return `${item.overdueDays} days overdue`
  if (item.remainingDays !== null) {
    if (item.remainingDays === 0) return 'Due today'
    return `${item.remainingDays} days remaining`
  }
  return ''
}

export function formatNextDue(item: MaintenanceStatusItem): string {
  const parts: string[] = []
  if (item.nextDueKm !== null) {
    parts.push(`${item.nextDueKm.toLocaleString()} km`)
  }
  if (item.nextDueDate !== null) {
    const d = parseISO(item.nextDueDate)
    parts.push(d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }))
  }
  return parts.join(' · ') || 'No interval set'
}

// Check if notification should be sent based on last notification date
export function shouldNotify(
  item: MaintenanceStatusItem,
  lastNotifiedAt: string | null
): boolean {
  const now = new Date()
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

  if (item.status === 'overdue') {
    // Notify every 7 days for overdue
    if (!lastNotifiedAt) return true
    return isBefore(parseISO(lastNotifiedAt), sevenDaysAgo)
  }

  if (item.status === 'due_soon') {
    // Notify once for due soon (if not notified in last 7 days)
    if (!lastNotifiedAt) return true
    return isBefore(parseISO(lastNotifiedAt), sevenDaysAgo)
  }

  return false
}

export function getNotificationMessage(item: MaintenanceStatusItem): { title: string; body: string } {
  const name = item.type.name

  if (item.status === 'overdue') {
    const parts: string[] = []
    if (item.overdueKm)   parts.push(`${item.overdueKm.toLocaleString()} km overdue`)
    if (item.overdueDays) parts.push(`${item.overdueDays} days overdue`)
    return {
      title: `⚠️ ${name} Overdue`,
      body:  parts.join(' · ') || `${name} service is overdue`,
    }
  }

  if (item.status === 'due_soon') {
    const parts: string[] = []
    if (item.remainingKm   !== null) parts.push(`${item.remainingKm.toLocaleString()} km left`)
    if (item.remainingDays !== null) parts.push(`${item.remainingDays} days left`)
    return {
      title: `🔔 ${name} Due Soon`,
      body:  parts.join(' · ') || `${name} service coming up`,
    }
  }

  return { title: name, body: '' }
}

export { isAfter }
