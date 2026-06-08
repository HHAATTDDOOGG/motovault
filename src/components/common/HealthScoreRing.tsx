import { getScoreColor, getScoreLabel } from '@/lib/healthScore'
import { cn } from '@/lib/utils'

interface HealthScoreRingProps {
  score: number
  size?: 'sm' | 'md' | 'lg'
  showLabel?: boolean
  className?: string
}

export function HealthScoreRing({ score, size = 'md', showLabel = false, className }: HealthScoreRingProps) {
  const color = getScoreColor(score)
  const label = getScoreLabel(score)

  const dimensions = {
    sm: { svgSize: 44, radius: 18, stroke: 3,  textSize: 'text-xs',  labelSize: 'text-[9px]' },
    md: { svgSize: 60, radius: 24, stroke: 4,  textSize: 'text-sm',  labelSize: 'text-[10px]' },
    lg: { svgSize: 96, radius: 38, stroke: 5,  textSize: 'text-xl',  labelSize: 'text-xs' },
  }

  const { svgSize, radius, stroke, textSize, labelSize } = dimensions[size]
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference
  const center = svgSize / 2

  return (
    <div className={cn('flex flex-col items-center gap-1', className)}>
      <div className="relative" style={{ width: svgSize, height: svgSize }}>
        <svg width={svgSize} height={svgSize} className="-rotate-90">
          {/* Track */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth={stroke}
          />
          {/* Progress */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 0.8s ease, stroke 0.4s ease' }}
          />
        </svg>

        {/* Score text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={cn('font-bold text-white leading-none', textSize)}>
            {Math.round(score)}
          </span>
          {size === 'lg' && (
            <span className={cn('text-white/40 leading-none mt-0.5', labelSize)}>%</span>
          )}
        </div>
      </div>

      {showLabel && (
        <span className={cn('font-medium', labelSize)} style={{ color }}>
          {label}
        </span>
      )}
    </div>
  )
}
