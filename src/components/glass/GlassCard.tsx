import { forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'overdue' | 'dueSoon' | 'healthy' | 'strong'
  hover?: boolean
  padding?: 'none' | 'sm' | 'md' | 'lg'
}

const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(
  ({ className, variant = 'default', hover = false, padding = 'md', children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          // Base glass styles
          'rounded-2xl border backdrop-blur-lg transition-all duration-200',
          // Padding
          padding === 'none' && 'p-0',
          padding === 'sm'   && 'p-3',
          padding === 'md'   && 'p-4',
          padding === 'lg'   && 'p-6',
          // Variants
          variant === 'default' && [
            'bg-white/[0.06] border-white/10',
            'shadow-[0_8px_32px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.08)]',
          ],
          variant === 'strong' && [
            'bg-white/[0.10] border-white/15',
            'shadow-[0_8px_32px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.12)]',
          ],
          variant === 'overdue' && [
            'bg-[rgba(255,59,48,0.12)] border-[rgba(255,59,48,0.25)]',
            'shadow-[0_8px_32px_rgba(0,0,0,0.4),0_0_20px_rgba(255,59,48,0.15)]',
          ],
          variant === 'dueSoon' && [
            'bg-[rgba(255,149,0,0.12)] border-[rgba(255,149,0,0.25)]',
            'shadow-[0_8px_32px_rgba(0,0,0,0.4),0_0_20px_rgba(255,149,0,0.15)]',
          ],
          variant === 'healthy' && [
            'bg-[rgba(48,209,88,0.08)] border-[rgba(48,209,88,0.20)]',
            'shadow-[0_8px_32px_rgba(0,0,0,0.4)]',
          ],
          // Hover
          hover && 'cursor-pointer hover:bg-white/[0.09] active:scale-[0.98]',
          className
        )}
        {...props}
      >
        {children}
      </div>
    )
  }
)

GlassCard.displayName = 'GlassCard'

export { GlassCard }
