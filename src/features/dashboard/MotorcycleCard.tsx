import { motion } from 'framer-motion'
import { Gauge, Edit3 } from 'lucide-react'
import { GlassCard } from '@/components/glass/GlassCard'
import { HealthScoreRing } from '@/components/common/HealthScoreRing'
import { formatOdometer } from '@/lib/utils'
import type { Motorcycle } from '@/types'
import type { HealthScore } from '@/types'

interface MotorcycleCardProps {
  motorcycle: Motorcycle
  healthScore: HealthScore
  onEditOdo: () => void
}

export function MotorcycleCard({ motorcycle, healthScore, onEditOdo }: MotorcycleCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
    >
      <GlassCard variant="strong" padding="lg" className="relative overflow-hidden">
        {/* Subtle gradient accent */}
        <div className="absolute inset-0 bg-gradient-to-br from-[rgba(0,48,135,0.15)] to-transparent pointer-events-none rounded-2xl" />

        <div className="relative flex items-center justify-between">
          {/* Motorcycle Info */}
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-white/40 uppercase tracking-widest mb-0.5">
              {motorcycle.year} {motorcycle.manufacturer}
            </p>
            <h2 className="text-xl font-bold text-white tracking-tight truncate">
              {motorcycle.name}
            </h2>
            <p className="text-sm text-white/50 mt-0.5">{motorcycle.model}</p>

            {/* Odometer */}
            <button
              onClick={onEditOdo}
              className="flex items-center gap-2 mt-3 group"
            >
              <div className="flex items-center gap-1.5 bg-white/[0.06] border border-white/10
                              rounded-xl px-3 py-1.5 transition-all duration-200
                              group-hover:bg-white/[0.10] group-hover:border-white/20">
                <Gauge size={14} className="text-[#0066CC]" />
                <span className="text-sm font-semibold text-white">
                  {formatOdometer(motorcycle.current_odo)}
                </span>
                <Edit3 size={11} className="text-white/30 group-hover:text-white/60 transition-colors" />
              </div>
            </button>
          </div>

          {/* Health Score Ring */}
          <div className="flex flex-col items-center gap-1.5 pl-4">
            <HealthScoreRing score={healthScore.score} size="lg" />
            <span className="text-[10px] font-medium text-white/40 uppercase tracking-wider">
              Health
            </span>
          </div>
        </div>

        {/* Stats row */}
        <div className="flex gap-3 mt-4 pt-4 border-t border-white/[0.06]">
          <StatPill
            label="Overdue"
            value={healthScore.overdueCount}
            color="#FF3B30"
          />
          <StatPill
            label="Due Soon"
            value={healthScore.dueSoonCount}
            color="#FF9500"
          />
          <StatPill
            label="Healthy"
            value={healthScore.healthyCount}
            color="#30D158"
          />
        </div>
      </GlassCard>
    </motion.div>
  )
}

function StatPill({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex-1 flex flex-col items-center gap-0.5 py-1.5 rounded-xl bg-white/[0.04]">
      <span className="text-base font-bold" style={{ color }}>{value}</span>
      <span className="text-[10px] text-white/40">{label}</span>
    </div>
  )
}
