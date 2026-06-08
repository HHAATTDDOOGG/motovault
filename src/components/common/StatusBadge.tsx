import { cn } from '@/lib/utils'
import type { MaintenanceStatus } from '@/types'

interface StatusBadgeProps {
  status: MaintenanceStatus
  className?: string
  pulse?: boolean
}

const config = {
  overdue: {
    label: 'Overdue',
    className: 'bg-[rgba(255,59,48,0.20)] text-[#FF3B30] border-[rgba(255,59,48,0.35)]',
  },
  due_soon: {
    label: 'Due Soon',
    className: 'bg-[rgba(255,149,0,0.20)] text-[#FF9500] border-[rgba(255,149,0,0.35)]',
  },
  healthy: {
    label: 'Healthy',
    className: 'bg-[rgba(48,209,88,0.15)] text-[#30D158] border-[rgba(48,209,88,0.30)]',
  },
}

export function StatusBadge({ status, className, pulse = false }: StatusBadgeProps) {
  const { label, className: variantClass } = config[status]

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border',
        variantClass,
        className
      )}
    >
      <span
        className={cn(
          'w-1.5 h-1.5 rounded-full bg-current',
          pulse && status === 'overdue' && 'animate-pulse'
        )}
      />
      {label}
    </span>
  )
}

interface CategoryBadgeProps {
  category: string
  className?: string
}

const categoryColors: Record<string, string> = {
  Engine:     'bg-orange-500/20 text-orange-300 border-orange-500/30',
  CVT:        'bg-purple-500/20 text-purple-300 border-purple-500/30',
  Brakes:     'bg-red-500/20 text-red-300 border-red-500/30',
  Electrical: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
  Wheels:     'bg-blue-500/20 text-blue-300 border-blue-500/30',
  Suspension: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
  Drivetrain: 'bg-green-500/20 text-green-300 border-green-500/30',
  Controls:   'bg-pink-500/20 text-pink-300 border-pink-500/30',
  Chassis:    'bg-gray-500/20 text-gray-300 border-gray-500/30',
}

export function CategoryBadge({ category, className }: CategoryBadgeProps) {
  const color = categoryColors[category] ?? 'bg-white/10 text-white/60 border-white/20'
  return (
    <span className={cn(
      'inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border',
      color, className
    )}>
      {category}
    </span>
  )
}
