import { motion } from 'framer-motion'
import { ChevronRight } from 'lucide-react'
import { GlassCard } from '@/components/glass/GlassCard'
import { CategoryBadge } from '@/components/common/StatusBadge'
import { formatRemainingKm, formatRemainingDays, formatNextDue } from '@/lib/maintenanceEngine'
import { formatDate } from '@/lib/utils'
import type { MaintenanceStatusItem, MaintenanceStatus } from '@/types'

interface MaintenanceItemProps {
  item: MaintenanceStatusItem
  index: number
  onPress?: () => void
}

const statusConfig: Record<MaintenanceStatus, {
  variant: 'overdue' | 'dueSoon' | 'healthy'
  dotColor: string
  labelColor: string
}> = {
  overdue:  { variant: 'overdue',  dotColor: '#FF3B30', labelColor: 'text-[#FF3B30]' },
  due_soon: { variant: 'dueSoon',  dotColor: '#FF9500', labelColor: 'text-[#FF9500]' },
  healthy:  { variant: 'healthy',  dotColor: '#30D158', labelColor: 'text-[#30D158]' },
}

export function MaintenanceItem({ item, index, onPress }: MaintenanceItemProps) {
  const cfg = statusConfig[item.status]
  const kmText   = formatRemainingKm(item)
  const dayText  = formatRemainingDays(item)
  const nextDue  = formatNextDue(item)
  const lastDate = item.lastLog ? formatDate(item.lastLog.performed_at) : 'Never serviced'

  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04, ease: [0.23, 1, 0.32, 1] }}
    >
      <GlassCard
        variant={cfg.variant}
        hover={!!onPress}
        padding="md"
        onClick={onPress}
        className="relative"
      >
        {/* Pulse dot for overdue */}
        {item.status === 'overdue' && (
          <span className="absolute top-3 right-3">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF3B30] opacity-60" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#FF3B30]" />
            </span>
          </span>
        )}

        <div className="flex items-start gap-3">
          {/* Status dot */}
          <div className="mt-0.5 flex-shrink-0">
            <div
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: cfg.dotColor, boxShadow: `0 0 8px ${cfg.dotColor}80` }}
            />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="text-sm font-semibold text-white">{item.type.name}</span>
              <CategoryBadge category={item.type.category} />
            </div>

            {/* Status message */}
            <div className="flex flex-wrap gap-x-3 gap-y-0.5">
              {kmText && (
                <span className={`text-xs font-medium ${cfg.labelColor}`}>{kmText}</span>
              )}
              {dayText && (
                <span className={`text-xs font-medium ${cfg.labelColor}`}>{dayText}</span>
              )}
            </div>

            {/* Meta */}
            <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1.5">
              <span className="text-xs text-white/35">Next: {nextDue}</span>
              <span className="text-xs text-white/25">Last: {lastDate}</span>
            </div>
          </div>

          {onPress && (
            <ChevronRight size={16} className="text-white/20 flex-shrink-0 mt-0.5" />
          )}
        </div>
      </GlassCard>
    </motion.div>
  )
}
