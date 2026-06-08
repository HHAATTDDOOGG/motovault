import type { MaintenanceStatusItem, HealthScore } from '@/types'

const OVERDUE_PENALTY  = 15
const DUE_SOON_PENALTY = 5

export function computeHealthScore(items: MaintenanceStatusItem[]): HealthScore {
  if (items.length === 0) {
    return {
      score:        100,
      overdueCount:  0,
      dueSoonCount:  0,
      healthyCount:  0,
      totalCount:    0,
    }
  }

  const overdueCount  = items.filter(i => i.status === 'overdue').length
  const dueSoonCount  = items.filter(i => i.status === 'due_soon').length
  const healthyCount  = items.filter(i => i.status === 'healthy').length

  const deductions =
    overdueCount  * OVERDUE_PENALTY +
    dueSoonCount  * DUE_SOON_PENALTY

  const score = Math.max(0, 100 - deductions)

  return {
    score,
    overdueCount,
    dueSoonCount,
    healthyCount,
    totalCount: items.length,
  }
}

export function getScoreColor(score: number): string {
  if (score >= 80) return '#30D158'
  if (score >= 50) return '#FF9500'
  return '#FF3B30'
}

export function getScoreLabel(score: number): string {
  if (score >= 90) return 'Excellent'
  if (score >= 75) return 'Good'
  if (score >= 50) return 'Fair'
  if (score >= 25) return 'Poor'
  return 'Critical'
}

export function getScoreGradient(score: number): string {
  if (score >= 80) return 'conic-gradient(#30D158 0% VAR%, rgba(255,255,255,0.08) VAR% 100%)'.replace(/VAR%/g, `${score}%`)
  if (score >= 50) return 'conic-gradient(#FF9500 0% VAR%, rgba(255,255,255,0.08) VAR% 100%)'.replace(/VAR%/g, `${score}%`)
  return 'conic-gradient(#FF3B30 0% VAR%, rgba(255,255,255,0.08) VAR% 100%)'.replace(/VAR%/g, `${score}%`)
}
