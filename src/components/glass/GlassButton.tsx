import { forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface GlassButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'primary' | 'danger' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
}

const GlassButton = forwardRef<HTMLButtonElement, GlassButtonProps>(
  ({ className, variant = 'default', size = 'md', loading, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          'relative inline-flex items-center justify-center gap-2 font-semibold',
          'rounded-xl border transition-all duration-200 select-none',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30',
          'active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100',
          // Sizes
          size === 'sm' && 'px-3 py-1.5 text-sm',
          size === 'md' && 'px-4 py-2.5 text-sm',
          size === 'lg' && 'px-6 py-3.5 text-base',
          // Variants
          variant === 'default' && [
            'bg-white/[0.08] border-white/15 text-white',
            'hover:bg-white/[0.12] backdrop-blur-sm',
          ],
          variant === 'primary' && [
            'bg-[rgba(0,48,135,0.8)] border-[rgba(0,102,204,0.5)] text-white',
            'hover:bg-[rgba(0,68,160,0.9)] shadow-[0_0_20px_rgba(0,102,204,0.3)]',
            'backdrop-blur-sm',
          ],
          variant === 'danger' && [
            'bg-[rgba(255,59,48,0.15)] border-[rgba(255,59,48,0.3)] text-[#FF3B30]',
            'hover:bg-[rgba(255,59,48,0.25)]',
          ],
          variant === 'ghost' && [
            'bg-transparent border-transparent text-white/70',
            'hover:bg-white/[0.06] hover:text-white',
          ],
          className
        )}
        {...props}
      >
        {loading && (
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
          </svg>
        )}
        {children}
      </button>
    )
  }
)

GlassButton.displayName = 'GlassButton'

export { GlassButton }
